import { getRedisClient } from "../config/redis.js";
import {
  bulkIncrementClicks,
  getCustomShortUrl,
  getShortUrl,
} from "../dao/shortUrl.js";

export const CACHE_KEY_PREFIX = "shorturl:redirect:";
export const CLICKS_HASH_KEY = "shorturl:analytics:clicks";
export const CLICKS_FLUSHING_KEY = "shorturl:analytics:clicks:flushing";
const NOT_FOUND_SENTINEL = "__NOT_FOUND__";
const DEFAULT_TTL_SECONDS = 3600;
const NOT_FOUND_TTL_SECONDS = 60;
const DEFAULT_FLUSH_INTERVAL_MS = 10_000;
const MAX_INVALIDATION_ENTRIES = 10_000;
const MAX_CONSISTENT_READ_RETRIES = 3;

let flushTimer = null;
let activeFlushPromise = null;
let flushGeneration = 0;
let pendingFlushingCleanup = false;
let invalidationEpoch = 0;
let evictedInvalidationFloor = 0;

const invalidationVersions = new Map();
const pendingInvalidations = new Set();

const getCacheKey = (slug) => `${CACHE_KEY_PREFIX}${slug}`;

const getInvalidationVersion = (slug) => {
  if (invalidationVersions.has(slug)) {
    return invalidationVersions.get(slug);
  }
  return evictedInvalidationFloor;
};

const bumpInvalidationVersion = (slug) => {
  invalidationEpoch += 1;
  invalidationVersions.set(slug, invalidationEpoch);
  if (invalidationVersions.size > MAX_INVALIDATION_ENTRIES) {
    const oldestKey = invalidationVersions.keys().next().value;
    if (oldestKey !== undefined) {
      const oldestVersion = invalidationVersions.get(oldestKey) || 0;
      if (oldestVersion > evictedInvalidationFloor) {
        evictedInvalidationFloor = oldestVersion;
      }
      invalidationVersions.delete(oldestKey);
    }
  }
  return invalidationEpoch;
};

const flushPendingInvalidations = async (redis) => {
  if (!redis || pendingInvalidations.size === 0) return;

  const slugs = [...pendingInvalidations];
  try {
    await redis.del(slugs.map(getCacheKey));
    slugs.forEach((slug) => pendingInvalidations.delete(slug));
  } catch (err) {
    console.warn(`Redis pending invalidation flush failed: ${err.message}`);
  }
};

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

// Only fall back to MongoDB when Redis is guaranteed NOT to have executed the increment.
// Ambiguous transport/timeout errors may have executed on Redis with a lost reply;
// incrementing MongoDB as well would double-count the redirect.
const isRedisWriteDefinitelyNotApplied = (err) => {
  if (!err) return false;
  if (err.notApplied === true) return true;
  if (err.name === "ClientOfflineError" || err.name === "ClientClosedError") return true;
  if (err.name === "ConnectionTimeoutError") return true;

  const message = String(err.message || "");
  if (
    /^(ERR|WRONGTYPE|READONLY|OOM|NOPERM|NOAUTH|EXECABORT)\b/i.test(message) ||
    /client is closed/i.test(message)
  ) {
    return true;
  }

  return false;
};

const recordClick = async (redis, id, slug) => {
  const docId = String(id);
  try {
    await redis.hIncrBy(CLICKS_HASH_KEY, docId, 1);
  } catch (err) {
    console.warn(`Redis click increment failed for "${slug}": ${err.message}`);
    if (isRedisWriteDefinitelyNotApplied(err)) {
      await bulkIncrementClicks([{ id: docId, count: 1 }]);
    } else {
      console.warn(
        `Skipping MongoDB fallback click for "${slug}" to avoid double-counting an ambiguous Redis write failure.`,
      );
    }
  }
};

export const getFlushGeneration = () => flushGeneration;

export const resolveRedirectUrl = async (slug) => {
  const redis = getRedisClient();
  if (!redis) {
    return getShortUrl(slug);
  }

  const key = getCacheKey(slug);

  if (pendingInvalidations.has(slug)) {
    try {
      await redis.del(key);
      pendingInvalidations.delete(slug);
    } catch (err) {
      console.warn(
        `Redis pending invalidation failed for "${slug}" (falling back to MongoDB): ${err.message}`,
      );
      return getShortUrl(slug);
    }
  }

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
      if (parsed?.id && parsed?.full && isLinkActiveAndUnexpired(parsed)) {
        await recordClick(redis, parsed.id, slug);
        return { full: parsed.full, short: slug };
      }
      await redis.del(key);
      if (parsed?.id) {
        return null;
      }
    } catch {
      try {
        await redis.del(key);
      } catch {
        // Ignore stale delete errors and fall through to DB.
      }
    }
  }

  const readVersion = getInvalidationVersion(slug);
  const doc = await getCustomShortUrl(slug);
  const now = new Date();

  if (!doc || !isLinkActiveAndUnexpired(doc, now)) {
    if (getInvalidationVersion(slug) === readVersion) {
      try {
        await redis.set(key, NOT_FOUND_SENTINEL, { EX: NOT_FOUND_TTL_SECONDS });
      } catch {
        // Fail open if negative cache write fails.
      }
    }
    return null;
  }

  const docId = String(doc._id);
  const ttlSeconds = computeCacheTtlSeconds(doc.expiresAt, now.getTime());
  if (ttlSeconds > 0 && getInvalidationVersion(slug) === readVersion) {
    try {
      await redis.set(
        key,
        JSON.stringify({
          id: docId,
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

  await recordClick(redis, docId, slug);
  return { full: doc.full, short: doc.short };
};

export const invalidateShortUrlCache = async (...slugs) => {
  const uniqueSlugs = [...new Set(slugs.filter((s) => typeof s === "string" && s.trim()))];
  if (uniqueSlugs.length === 0) return;

  uniqueSlugs.forEach((slug) => bumpInvalidationVersion(slug));

  const redis = getRedisClient();
  if (!redis) {
    uniqueSlugs.forEach((slug) => pendingInvalidations.add(slug));
    return;
  }

  const combinedSlugs = [...new Set([...pendingInvalidations, ...uniqueSlugs])];
  try {
    await redis.del(combinedSlugs.map(getCacheKey));
    combinedSlugs.forEach((slug) => pendingInvalidations.delete(slug));
  } catch (err) {
    uniqueSlugs.forEach((slug) => pendingInvalidations.add(slug));
    console.warn(`Redis cache invalidation failed: ${err.message}`);
  }
};

export const getPendingClicksForIds = async (ids) => {
  const result = Object.create(null);
  const redis = getRedisClient();
  if (!redis || !Array.isArray(ids) || ids.length === 0) {
    return result;
  }

  const stringIds = ids.map((id) => String(id));
  const includeFlushing = !pendingFlushingCleanup;
  try {
    const [activeValues, flushingValues] = await Promise.all([
      redis.hmGet(CLICKS_HASH_KEY, stringIds),
      includeFlushing
        ? redis.hmGet(CLICKS_FLUSHING_KEY, stringIds).catch(() => [])
        : Promise.resolve([]),
    ]);

    stringIds.forEach((id, index) => {
      const activeCount = Number.parseInt(activeValues?.[index], 10) || 0;
      const flushingCount = Number.parseInt(flushingValues?.[index], 10) || 0;
      const total = activeCount + flushingCount;
      if (total > 0) {
        result[id] = total;
      }
    });
    return result;
  } catch (err) {
    console.warn(`Redis pending clicks read failed: ${err.message}`);
    return result;
  }
};

export const getAllPendingClicksMap = async () => {
  const result = Object.create(null);
  const redis = getRedisClient();
  if (!redis) {
    return result;
  }

  const includeFlushing = !pendingFlushingCleanup;
  try {
    const [activeEntries, flushingEntries] = await Promise.all([
      redis.hGetAll(CLICKS_HASH_KEY),
      includeFlushing
        ? redis.hGetAll(CLICKS_FLUSHING_KEY).catch(() => ({}))
        : Promise.resolve({}),
    ]);

    const addEntries = (entries) => {
      for (const [id, rawVal] of Object.entries(entries || {})) {
        const count = Number.parseInt(rawVal, 10);
        if (id && Number.isFinite(count) && count > 0) {
          result[id] = (result[id] || 0) + count;
        }
      }
    };

    addEntries(activeEntries);
    addEntries(flushingEntries);
    return result;
  } catch (err) {
    console.warn(`Redis all pending clicks read failed: ${err.message}`);
    return result;
  }
};

// Reads persisted docs and pending Redis click counts from a consistent flush generation,
// retrying when a flush commits or detaches between reads.
export const readWithPendingClickConsistency = async (readDocs, extractIds) => {
  for (let attempt = 0; attempt < MAX_CONSISTENT_READ_RETRIES; attempt += 1) {
    if (activeFlushPromise) {
      await activeFlushPromise;
    }

    const genBefore = flushGeneration;
    const result = await readDocs();
    const ids = extractIds(result);
    const pendingMap = await getPendingClicksForIds(ids);
    const genAfter = flushGeneration;

    if (genBefore === genAfter && !activeFlushPromise) {
      return { result, pendingMap };
    }
  }

  // Final best-effort read after retries exhausted.
  const result = await readDocs();
  const pendingMap = await getPendingClicksForIds(extractIds(result));
  return { result, pendingMap };
};

const cleanupFlushingBatch = async (redis, committedCount) => {
  try {
    await redis.del(CLICKS_FLUSHING_KEY);
    pendingFlushingCleanup = false;
    return true;
  } catch (firstErr) {
    try {
      await redis.del(CLICKS_FLUSHING_KEY);
      pendingFlushingCleanup = false;
      return true;
    } catch (retryErr) {
      pendingFlushingCleanup = committedCount > 0;
      console.warn(
        `Committed ${committedCount} click update(s) to MongoDB, but failed to delete ${CLICKS_FLUSHING_KEY}: ${retryErr.message || firstErr.message}`,
      );
      return false;
    }
  }
};

const processFlushingHash = async (redis) => {
  const rawEntries = await redis.hGetAll(CLICKS_FLUSHING_KEY);
  const entries = Object.entries(rawEntries || {})
    .map(([id, value]) => ({
      id,
      count: Number.parseInt(value, 10),
    }))
    .filter((item) => item.id && Number.isFinite(item.count) && item.count > 0);

  if (entries.length === 0) {
    await cleanupFlushingBatch(redis, 0);
    return { flushed: 0 };
  }

  let submittedEntries = entries;
  try {
    const outcome = await bulkIncrementClicks(entries);
    if (outcome?.submittedEntries) {
      submittedEntries = outcome.submittedEntries;
    }
  } catch (dbErr) {
    const writeErrors = Array.isArray(dbErr?.writeErrors) ? dbErr.writeErrors : null;
    const validFailedIndices = new Set();

    if (writeErrors && writeErrors.length > 0) {
      const mapping = Array.isArray(dbErr?.submittedEntries)
        ? dbErr.submittedEntries
        : submittedEntries;

      let hasAllValidIndices = true;
      for (const writeErr of writeErrors) {
        if (
          Number.isInteger(writeErr?.index) &&
          writeErr.index >= 0 &&
          writeErr.index < mapping.length
        ) {
          validFailedIndices.add(writeErr.index);
        } else {
          hasAllValidIndices = false;
        }
      }

      if (hasAllValidIndices && validFailedIndices.size > 0) {
        const confirmedIds = [];
        let allFailedRequeued = true;

        for (let i = 0; i < mapping.length; i += 1) {
          const entry = mapping[i];
          if (!validFailedIndices.has(i)) {
            confirmedIds.push(entry.id);
            continue;
          }
          try {
            await redis.hIncrBy(CLICKS_HASH_KEY, entry.id, entry.count);
            confirmedIds.push(entry.id);
          } catch {
            allFailedRequeued = false;
          }
        }

        // Remove any invalid/unsubmitted IDs from the flushing batch as well.
        const submittedIdSet = new Set(mapping.map((e) => e.id));
        const unsubmittedIds = entries
          .filter((e) => !submittedIdSet.has(e.id))
          .map((e) => e.id);
        const idsToRemove = [...confirmedIds, ...unsubmittedIds];

        if (allFailedRequeued) {
          await cleanupFlushingBatch(redis, 0);
        } else if (idsToRemove.length > 0 && typeof redis.hDel === "function") {
          await redis.hDel(CLICKS_FLUSHING_KEY, idsToRemove).catch(() => {});
        }

        flushGeneration += 1;
        const committedCount = mapping.reduce(
          (sum, entry, i) => (validFailedIndices.has(i) ? sum : sum + entry.count),
          0,
        );
        console.error(`Partial failure flushing Redis clicks to MongoDB: ${dbErr.message}`);
        return { flushed: committedCount, error: dbErr };
      }
    }

    // Explicit recovery policy when no reliable per-operation failed indexes are provided:
    // keep CLICKS_FLUSHING_KEY intact without requeueing so the next flush retries safely.
    console.error(
      `Failed to flush Redis clicks to MongoDB (retaining ${CLICKS_FLUSHING_KEY} for retry): ${dbErr.message}`,
    );
    return { flushed: 0, error: dbErr };
  }

  // MongoDB committed all updates; bump flushGeneration before cleanup so concurrent
  // readers re-sync and never combine committed DB totals with a stale flushing batch.
  flushGeneration += 1;
  await cleanupFlushingBatch(redis, submittedEntries.length);
  const totalClicks = submittedEntries.reduce((sum, item) => sum + item.count, 0);
  return { flushed: totalClicks };
};

const runFlushCycle = async () => {
  const redis = getRedisClient();
  if (!redis) {
    return { flushed: 0 };
  }

  await flushPendingInvalidations(redis);
  let totalFlushed = 0;

  try {
    // If a prior flush committed to MongoDB but failed to delete CLICKS_FLUSHING_KEY,
    // finish cleanup without replaying already-committed increments.
    if (pendingFlushingCleanup) {
      const cleaned = await cleanupFlushingBatch(redis, 1);
      if (!cleaned) {
        return { flushed: 0, error: new Error(`Failed to clean up ${CLICKS_FLUSHING_KEY}`) };
      }
    }

    const hasDetachedBatch = await redis.exists(CLICKS_FLUSHING_KEY);
    if (hasDetachedBatch) {
      const recovered = await processFlushingHash(redis);
      totalFlushed += recovered.flushed;
      if (recovered.error) {
        return { flushed: totalFlushed, error: recovered.error };
      }
    }

    const hasActiveClicks = await redis.exists(CLICKS_HASH_KEY);
    if (!hasActiveClicks) {
      return { flushed: totalFlushed };
    }

    if (typeof redis.renameNX === "function") {
      const moved = await redis.renameNX(CLICKS_HASH_KEY, CLICKS_FLUSHING_KEY);
      if (!moved) {
        return { flushed: totalFlushed };
      }
    } else {
      await redis.rename(CLICKS_HASH_KEY, CLICKS_FLUSHING_KEY);
    }

    flushGeneration += 1;
    const current = await processFlushingHash(redis);
    totalFlushed += current.flushed;
    return current.error
      ? { flushed: totalFlushed, error: current.error }
      : { flushed: totalFlushed };
  } catch (err) {
    if (!String(err.message || "").includes("no such key")) {
      console.warn(`Redis click flush error: ${err.message}`);
      return { flushed: totalFlushed, error: err };
    }
    return { flushed: totalFlushed };
  }
};

export const flushPendingClicks = async () => {
  while (activeFlushPromise) {
    await activeFlushPromise;
  }

  const redis = getRedisClient();
  if (!redis) {
    return { flushed: 0 };
  }

  const promise = runFlushCycle().finally(() => {
    if (activeFlushPromise === promise) {
      activeFlushPromise = null;
    }
  });

  activeFlushPromise = promise;
  return promise;
};

export const startClickFlushScheduler = (intervalMs = DEFAULT_FLUSH_INTERVAL_MS) => {
  if (flushTimer || !getRedisClient()) return;

  // Trigger an initial recovery flush immediately on startup for any detached batch.
  flushPendingClicks().catch((err) => {
    console.warn(`Startup click recovery flush failed: ${err.message}`);
  });

  flushTimer = setInterval(() => {
    if (activeFlushPromise) return;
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
