import crypto from "node:crypto";
import { getRedisClient } from "../config/redis.js";
import {
  bulkIncrementClicks,
  getCustomShortUrl,
  getShortUrl,
} from "../dao/shortUrl.js";

const CACHE_KEY_PREFIX = "shorturl:";
const CLICKS_HASH_KEY = "shorturl:clicks";
const NOT_FOUND_SENTINEL = "__NOT_FOUND__";
const DEFAULT_TTL_SECONDS = 3600;
const NOT_FOUND_TTL_SECONDS = 60;
const DEFAULT_FLUSH_INTERVAL_MS = 10_000;

let flushTimer = null;
let isFlushing = false;

const getCacheKey = (slug) => `${CACHE_KEY_PREFIX}${slug}`;

const isLinkActiveAndUnexpired = (entry, now = new Date()) => {
  if (!entry || entry.isActive === false) {
    return false;
  }
  if (entry.expiresAt && new Date(entry.expiresAt) <= now) {
    return false;
  }
  return true;
};

const computeCacheTtlSeconds = (expiresAt, nowMs = Date.now()) => {
  if (!expiresAt) {
    return DEFAULT_TTL_SECONDS;
  }
  const remainingSeconds = Math.floor((new Date(expiresAt).getTime() - nowMs) / 1000);
  if (remainingSeconds <= 0) {
    return 0;
  }
  return Math.min(DEFAULT_TTL_SECONDS, remainingSeconds);
};

const recordCachedClick = async (redis, slug) => {
  try {
    await redis.hIncrBy(CLICKS_HASH_KEY, slug, 1);
  } catch (err) {
    console.warn(`Redis click increment failed for "${slug}": ${err.message}`);
  }
};

export const resolveRedirectUrl = async (slug) => {
  const redis = getRedisClient();
  if (!redis) {
    return getShortUrl(slug);
  }

  const key = getCacheKey(slug);
  let cached;

  try {
    cached = await redis.get(key);
  } catch (err) {
    console.warn(`Redis GET failed for "${slug}" (falling back to MongoDB): ${err.message}`);
    return getShortUrl(slug);
  }

  if (cached === NOT_FOUND_SENTINEL) {
    return null;
  }

  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      if (parsed?.full && isLinkActiveAndUnexpired(parsed)) {
        await recordCachedClick(redis, slug);
        return { full: parsed.full, short: slug };
      }
      await redis.del(key);
      return null;
    } catch {
      try {
        await redis.del(key);
      } catch {
        // Ignore stale delete errors and fall through to DB.
      }
    }
  }

  const doc = await getCustomShortUrl(slug);
  const now = new Date();

  if (!doc || !isLinkActiveAndUnexpired(doc, now)) {
    try {
      await redis.set(key, NOT_FOUND_SENTINEL, { EX: NOT_FOUND_TTL_SECONDS });
    } catch {
      // Fail open if negative cache write fails.
    }
    return null;
  }

  const ttlSeconds = computeCacheTtlSeconds(doc.expiresAt, now.getTime());
  if (ttlSeconds > 0) {
    try {
      await redis.set(
        key,
        JSON.stringify({
          full: doc.full,
          isActive: doc.isActive ?? true,
          expiresAt: doc.expiresAt ? new Date(doc.expiresAt).toISOString() : null,
        }),
        { EX: ttlSeconds },
      );
    } catch {
      // Fail open if positive cache write fails.
    }
  }

  try {
    await redis.hIncrBy(CLICKS_HASH_KEY, slug, 1);
  } catch {
    // Fall back to atomic MongoDB increment if Redis counter write fails.
    await bulkIncrementClicks([{ slug, count: 1 }]);
  }

  return { full: doc.full, short: doc.short };
};

export const invalidateShortUrlCache = async (...slugs) => {
  const redis = getRedisClient();
  if (!redis) return;

  const uniqueKeys = [...new Set(slugs.filter((s) => typeof s === "string" && s.trim()))].map(
    getCacheKey,
  );
  if (uniqueKeys.length === 0) return;

  try {
    await redis.del(uniqueKeys);
  } catch (err) {
    console.warn(`Redis cache invalidation failed: ${err.message}`);
  }
};

export const getPendingClicksForSlugs = async (slugs) => {
  const redis = getRedisClient();
  if (!redis || !Array.isArray(slugs) || slugs.length === 0) {
    return {};
  }

  try {
    const values = await redis.hmGet(CLICKS_HASH_KEY, slugs);
    const result = {};
    slugs.forEach((slug, index) => {
      const count = Number.parseInt(values?.[index], 10);
      if (Number.isFinite(count) && count > 0) {
        result[slug] = count;
      }
    });
    return result;
  } catch (err) {
    console.warn(`Redis pending clicks read failed: ${err.message}`);
    return {};
  }
};

export const flushPendingClicks = async () => {
  const redis = getRedisClient();
  if (!redis || isFlushing) {
    return { flushed: 0 };
  }

  isFlushing = true;
  const tempKey = `${CLICKS_HASH_KEY}:flushing:${crypto.randomUUID()}`;

  try {
    const exists = await redis.exists(CLICKS_HASH_KEY);
    if (!exists) {
      return { flushed: 0 };
    }

    await redis.rename(CLICKS_HASH_KEY, tempKey);
    const rawEntries = await redis.hGetAll(tempKey);
    const entries = Object.entries(rawEntries || {})
      .map(([slug, value]) => ({
        slug,
        count: Number.parseInt(value, 10),
      }))
      .filter((item) => item.slug && Number.isFinite(item.count) && item.count > 0);

    if (entries.length === 0) {
      await redis.del(tempKey);
      return { flushed: 0 };
    }

    try {
      await bulkIncrementClicks(entries);
      await redis.del(tempKey);
      const totalClicks = entries.reduce((sum, item) => sum + item.count, 0);
      return { flushed: totalClicks };
    } catch (dbErr) {
      // Re-queue unflushed counts back into Redis so analytics aren't lost on transient DB errors.
      await Promise.allSettled(
        entries.map(({ slug, count }) => redis.hIncrBy(CLICKS_HASH_KEY, slug, count)),
      );
      await redis.del(tempKey);
      console.error(`Failed to flush Redis clicks to MongoDB: ${dbErr.message}`);
      return { flushed: 0, error: dbErr };
    }
  } catch (err) {
    // Another worker/flush may have raced the rename.
    if (!String(err.message || "").includes("no such key")) {
      console.warn(`Redis click flush error: ${err.message}`);
    }
    return { flushed: 0 };
  } finally {
    isFlushing = false;
  }
};

export const startClickFlushScheduler = (intervalMs = DEFAULT_FLUSH_INTERVAL_MS) => {
  if (flushTimer || !getRedisClient()) return;

  flushTimer = setInterval(() => {
    flushPendingClicks().catch((err) => {
      console.warn(`Scheduled click flush failed: ${err.message}`);
    });
  }, intervalMs);
  flushTimer.unref?.();
};

export const stopClickFlushScheduler = () => {
  if (!flushTimer) return;
  clearInterval(flushTimer);
  flushTimer = null;
};
