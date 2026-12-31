import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import mongoose from "mongoose";
import request from "supertest";

const execFileAsync = promisify(execFile);

const EXPECTED_REDIS_URL = "redis://127.0.0.1:6380/0";
const EXPECTED_MONGO_URI = "mongodb://127.0.0.1:27018/shortli_redis_test";

const env = process.env;
assert.equal(
  env.TEST_REDIS_URL,
  EXPECTED_REDIS_URL,
  `TEST_REDIS_URL must be ${EXPECTED_REDIS_URL}`,
);
assert.equal(
  env.TEST_MONGO_URI,
  EXPECTED_MONGO_URI,
  `TEST_MONGO_URI must be ${EXPECTED_MONGO_URI}`,
);

// Assign isolated env before importing any Shortli module (dotenv preserves existing vars).
Object.assign(env, {
  NODE_ENV: "test",
  REDIS_URL: env.TEST_REDIS_URL,
  MONGO_URI: env.TEST_MONGO_URI,
  UPSTASH_REDIS_REST_URL: "",
  UPSTASH_REDIS_REST_TOKEN: "",
  JWT_SECRET: "isolated-test-only",
  JWT_REFRESH_SECRET: "isolated-refresh-only",
  APP_URL: "http://localhost:3000",
  FRONTEND_URL: "http://localhost:5173",
});

const { default: app } = await import("../../app.js");
const cfg = await import("../../src/config/redis.js");
const cache = await import("../../src/services/redirectCache.service.js");
const { default: ShortUrl } = await import("../../src/models/shortUrl.model.js");
const { default: User } = await import("../../src/models/user.model.js");
const { default: RefreshToken } = await import("../../src/models/refreshToken.model.js");

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "../../..");
const NOT_FOUND_URL = "http://localhost:5173/not-found";
const RUN_ID = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const ownedSlugs = new Set();
const ownedDocIds = new Set();
const ownedUserIds = new Set();

const slugFor = (label) => {
  const slug = `it-${RUN_ID}-${label}`;
  ownedSlugs.add(slug);
  return slug;
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const pollUntil = async (fn, { deadlineMs, intervalMs = 150, description = "condition" }) => {
  const deadline = Date.now() + deadlineMs;
  let lastError;
  while (Date.now() < deadline) {
    try {
      const value = await fn();
      if (value) {
        return value;
      }
    } catch (err) {
      lastError = err;
    }
    await sleep(intervalMs);
  }
  const suffix = lastError ? ` (last error: ${lastError.message})` : "";
  throw new Error(`Timed out waiting for ${description} after ${deadlineMs}ms${suffix}`);
};

const createOwnerAgent = async (label) => {
  const agent = request.agent(app);
  const email = `it-${RUN_ID}-${label}@example.com`;
  const res = await agent.post("/api/auth/register").send({
    name: `IT User ${label}`,
    email,
    password: "Password123!",
  });
  assert.equal(res.status, 201);
  ownedUserIds.add(String(res.body.user.id));
  return agent;
};

const createLink = async (agent, { url, slug, expiresAt }) => {
  const payload = { url, slug };
  if (expiresAt) {
    payload.expiresAt = expiresAt;
  }
  const res = await agent.post("/api/create").send(payload);
  assert.equal(res.status, 201);
  const doc = await ShortUrl.findOne({ short: slug }).lean();
  assert.ok(doc, `Expected persisted ShortUrl for slug ${slug}`);
  ownedDocIds.add(String(doc._id));
  return doc;
};

const getRedirect = (slug) => request(app).get(`/${slug}`).redirects(0);

const assertNoPendingClicksForId = async (redis, id) => {
  for (const key of [cache.CLICKS_HASH_KEY, cache.CLICKS_FLUSHING_KEY]) {
    assert.equal(await redis.hGet(key, id), null);
  }
};

describe("Real Redis Integration", { concurrency: 1 }, () => {
  let agent;

  before(async () => {
    await mongoose.connect(env.TEST_MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    const client = await cfg.connectRedis();
    assert.ok(client?.isReady, "Real Redis required");
    assert.equal(await client.ping(), "PONG");
    agent = await createOwnerAgent("owner");
  });

  after(async () => {
    cache.stopClickFlushScheduler();

    try {
      const redis = cfg.getRedisClient();
      if (redis) {
        await cache.flushPendingClicks();
        const cacheKeys = [...ownedSlugs].map((slug) => `${cache.CACHE_KEY_PREFIX}${slug}`);
        if (cacheKeys.length > 0) {
          await redis.del(cacheKeys);
        }
        const docIds = [...ownedDocIds];
        if (docIds.length > 0) {
          await redis.hDel(cache.CLICKS_HASH_KEY, docIds);
          await redis.hDel(cache.CLICKS_FLUSHING_KEY, docIds);
        }
      }

      if (ownedDocIds.size > 0) {
        await ShortUrl.deleteMany({ _id: { $in: [...ownedDocIds] } });
      }
      if (ownedUserIds.size > 0) {
        await RefreshToken.deleteMany({ userId: { $in: [...ownedUserIds] } });
        await User.deleteMany({ _id: { $in: [...ownedUserIds] } });
      }
    } finally {
      try {
        await cfg.closeRedis();
      } finally {
        await mongoose.disconnect();
      }
    }
  });

  it("01: negative-caches missing slug and invalidates it on create", async () => {
    const redis = cfg.getRedisClient();
    assert.ok(redis?.isReady);

    const slug = slugFor("miss-create");
    const missRes = await getRedirect(slug);
    assert.equal(missRes.status, 302);
    assert.equal(missRes.headers.location, NOT_FOUND_URL);

    const cacheKey = `${cache.CACHE_KEY_PREFIX}${slug}`;
    assert.equal(await redis.get(cacheKey), "__NOT_FOUND__");
    const negTtl = await redis.ttl(cacheKey);
    assert.ok(negTtl > 0 && negTtl <= 60, `Expected 0 < TTL <= 60, got ${negTtl}`);

    await createLink(agent, { url: "https://example.com/created-after-miss", slug });
    assert.equal(await redis.get(cacheKey), null);

    await cache.flushPendingClicks();
  });

  it("02: caches redirect with doc id, overlays pending clicks, and flushes idempotently", async () => {
    const redis = cfg.getRedisClient();
    assert.ok(redis?.isReady);

    const target = "https://example.com/cached";
    const slug = slugFor("two-clicks");
    const createdDoc = await createLink(agent, { url: target, slug });
    const id = String(createdDoc._id);
    const cacheKey = `${cache.CACHE_KEY_PREFIX}${slug}`;

    const firstRes = await getRedirect(slug);
    assert.equal(firstRes.status, 302);
    assert.equal(firstRes.headers.location, target);

    const cachedRaw = await redis.get(cacheKey);
    assert.ok(cachedRaw, "Expected cache entry to be populated after first GET");
    const cached = JSON.parse(cachedRaw);
    assert.equal(cached.id, id);
    assert.equal(cached.full, target);
    const ttl = await redis.ttl(cacheKey);
    assert.ok(ttl > 0 && ttl <= 3600, `Expected 0 < TTL <= 3600, got ${ttl}`);

    const secondRes = await getRedirect(slug);
    assert.equal(secondRes.status, 302);
    assert.equal(secondRes.headers.location, target);

    const docBeforeFlush = await ShortUrl.findById(id).lean();
    assert.equal(docBeforeFlush.clicks, 0);
    assert.equal(await redis.hGet(cache.CLICKS_HASH_KEY, id), "2");

    const dashboardRes = await agent.get("/api/urls").query({ search: slug }).expect(200);
    assert.equal(dashboardRes.body.urls.find((x) => x.short === slug)?.clicks, 2);

    await cache.flushPendingClicks();
    await cache.flushPendingClicks();

    assert.equal((await ShortUrl.findById(id).lean()).clicks, 2);
    await assertNoPendingClicksForId(redis, id);
  });

  it("03: keeps cache consistent across edit, rename, pause, resume, and delete", async () => {
    const redis = cfg.getRedisClient();
    assert.ok(redis?.isReady);

    const oldSlug = slugFor("edit-old");
    const newSlug = slugFor("edit-new");
    const initialTarget = "https://example.com/initial";
    const editedTarget = "https://example.com/edited";
    const doc = await createLink(agent, { url: initialTarget, slug: oldSlug });
    const id = String(doc._id);

    // Warm cache before editing destination
    const warm1 = await getRedirect(oldSlug);
    assert.equal(warm1.status, 302);
    assert.equal(warm1.headers.location, initialTarget);
    assert.ok(await redis.get(`${cache.CACHE_KEY_PREFIX}${oldSlug}`));

    const editRes = await agent.patch(`/api/urls/${id}`).send({ url: editedTarget }).expect(200);
    assert.equal(editRes.body.url.full, editedTarget);

    const afterEdit = await getRedirect(oldSlug);
    assert.equal(afterEdit.status, 302);
    assert.equal(afterEdit.headers.location, editedTarget);

    // Warm cache before renaming slug; immutable document ID stays unchanged
    const renameRes = await agent.patch(`/api/urls/${id}`).send({ slug: newSlug }).expect(200);
    assert.equal(renameRes.body.url.short, newSlug);
    assert.equal(await redis.get(`${cache.CACHE_KEY_PREFIX}${oldSlug}`), null);

    const oldSlugRes = await getRedirect(oldSlug);
    assert.equal(oldSlugRes.status, 302);
    assert.equal(oldSlugRes.headers.location, NOT_FOUND_URL);

    const newSlugRes = await getRedirect(newSlug);
    assert.equal(newSlugRes.status, 302);
    assert.equal(newSlugRes.headers.location, editedTarget);
    const renamedCached = JSON.parse(await redis.get(`${cache.CACHE_KEY_PREFIX}${newSlug}`));
    assert.equal(renamedCached.id, id);

    // Pause blocks redirects immediately and never adds a click
    await agent.patch(`/api/urls/${id}`).send({ isActive: false }).expect(200);
    const pausedRes = await getRedirect(newSlug);
    assert.equal(pausedRes.status, 302);
    assert.equal(pausedRes.headers.location, NOT_FOUND_URL);
    assert.equal(await redis.hGet(cache.CLICKS_HASH_KEY, id), "3");

    // Resume restores destination
    await agent.patch(`/api/urls/${id}`).send({ isActive: true }).expect(200);
    const resumedRes = await getRedirect(newSlug);
    assert.equal(resumedRes.status, 302);
    assert.equal(resumedRes.headers.location, editedTarget);

    // Delete removes cached entry and stops redirects
    await agent.delete(`/api/urls/${id}`).expect(200);
    assert.equal(await redis.get(`${cache.CACHE_KEY_PREFIX}${newSlug}`), null);
    const deletedRes = await getRedirect(newSlug);
    assert.equal(deletedRes.status, 302);
    assert.equal(deletedRes.headers.location, NOT_FOUND_URL);

    await cache.flushPendingClicks();
    assert.equal(await ShortUrl.findById(id).lean(), null);
    await assertNoPendingClicksForId(redis, id);
  });

  it("04: caps TTL to expiry and persists exactly 20 concurrent clicks", async () => {
    const redis = cfg.getRedisClient();
    assert.ok(redis?.isReady);

    // Part A: 5-second expiry TTL cap and transition to /not-found
    const expSlug = slugFor("expiring");
    const expTarget = "https://example.com/expiring";
    const expiresAtMs = Date.now() + 5000;
    const expDoc = await createLink(agent, {
      url: expTarget,
      slug: expSlug,
      expiresAt: new Date(expiresAtMs).toISOString(),
    });
    const expId = String(expDoc._id);

    const beforeExp = await getRedirect(expSlug);
    assert.equal(beforeExp.status, 302);
    assert.equal(beforeExp.headers.location, expTarget);

    const remainingSeconds = Math.ceil((expiresAtMs - Date.now()) / 1000);
    const ttl = await redis.ttl(`${cache.CACHE_KEY_PREFIX}${expSlug}`);
    assert.ok(
      ttl > 0 && ttl <= remainingSeconds + 1,
      `Expected 0 < TTL <= ${remainingSeconds + 1}, got ${ttl}`,
    );

    await pollUntil(
      async () => {
        const res = await getRedirect(expSlug);
        return res.status === 302 && res.headers.location === NOT_FOUND_URL;
      },
      { deadlineMs: 10_000, intervalMs: 250, description: "expiring link to redirect to /not-found" },
    );

    await cache.flushPendingClicks();
    assert.equal((await ShortUrl.findById(expId).lean()).clicks, 1);

    // Part B: 20 concurrent redirects persist exactly 20 clicks across double flush
    const concSlug = slugFor("concurrent");
    const concTarget = "https://example.com/concurrent";
    const concDoc = await createLink(agent, { url: concTarget, slug: concSlug });
    const concId = String(concDoc._id);

    const responses = await Promise.all(Array.from({ length: 20 }, () => getRedirect(concSlug)));
    for (const res of responses) {
      assert.equal(res.status, 302);
      assert.equal(res.headers.location, concTarget);
    }

    await cache.flushPendingClicks();
    await cache.flushPendingClicks();

    assert.equal((await ShortUrl.findById(concId).lean()).clicks, 20);
    await assertNoPendingClicksForId(redis, concId);
  });

  it("05: fails open to MongoDB during a real Redis outage and recovers on the same client", { timeout: 90_000 }, async () => {
    const originalClient = cfg.getRedisClient();
    assert.ok(originalClient?.isReady, "Expected original Redis client to be ready");

    const slug = slugFor("outage");
    const missingSlug = slugFor("outage-missing");
    const target = "https://example.com/outage";
    const doc = await createLink(agent, { url: target, slug });
    const id = String(doc._id);

    // Warm link twice and flush so MongoDB starts at 2 clicks
    for (let i = 0; i < 2; i += 1) {
      const res = await getRedirect(slug);
      assert.equal(res.status, 302);
      assert.equal(res.headers.location, target);
    }
    await cache.flushPendingClicks();
    assert.equal((await ShortUrl.findById(id).lean()).clicks, 2);

    const dockerCompose = (args, timeout = 30_000) =>
      execFileAsync(
        "docker",
        ["compose", "-p", "shortli-it", "-f", "compose.redis-test.yml", ...args],
        { cwd: REPO_ROOT, timeout },
      );

    const offlineLatenciesMs = [];

    try {
      await dockerCompose(["stop", "-t", "1", "redis"], 25_000);

      await pollUntil(() => cfg.getRedisClient() === null, {
        deadlineMs: 5000,
        intervalMs: 100,
        description: "cfg.getRedisClient() to return null while Redis is stopped",
      });

      // 3 offline redirects should fail open to MongoDB within 3s each (2 + 3 = 5)
      for (let i = 0; i < 3; i += 1) {
        const start = Date.now();
        const res = await getRedirect(slug);
        const elapsedMs = Date.now() - start;
        offlineLatenciesMs.push(elapsedMs);

        assert.equal(res.status, 302);
        assert.equal(res.headers.location, target);
        assert.ok(elapsedMs < 3000, `Offline redirect took ${elapsedMs}ms (>= 3000ms)`);
      }

      assert.equal((await ShortUrl.findById(id).lean()).clicks, 5);

      const missRes = await getRedirect(missingSlug);
      assert.equal(missRes.status, 302);
      assert.equal(missRes.headers.location, NOT_FOUND_URL);
      assert.equal((await ShortUrl.findById(id).lean()).clicks, 5);
    } finally {
      await dockerCompose(["up", "-d", "--wait", "redis"], 45_000);
    }

    const recoveredClient = await pollUntil(
      async () => {
        const client = cfg.getRedisClient();
        if (!client?.isReady || client !== originalClient) return null;
        return (await client.ping()) === "PONG" ? client : null;
      },
      {
        deadlineMs: 20_000,
        intervalMs: 250,
        description: "original Redis client to reconnect and respond with PONG",
      },
    );

    const afterRecovery = await getRedirect(slug);
    assert.equal(afterRecovery.status, 302);
    assert.equal(afterRecovery.headers.location, target);

    assert.equal(await recoveredClient.hGet(cache.CLICKS_HASH_KEY, id), "1");

    await cache.flushPendingClicks();
    await cache.flushPendingClicks();

    assert.equal((await ShortUrl.findById(id).lean()).clicks, 6);
    await assertNoPendingClicksForId(recoveredClient, id);

    console.info(
      `Outage fallback evidence: offlineLatenciesMs=${JSON.stringify(offlineLatenciesMs)}, clickSequence=[2 -> 5 -> 6]`,
    );
  });
});
