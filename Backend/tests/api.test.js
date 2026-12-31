import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import mongoose from "mongoose";
import request from "supertest";

// Set test environment variables before importing app.js so dotenv preserves them
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = process.env.JWT_SECRET || "test_jwt_secret";
process.env.APP_URL = "http://localhost:3000";
process.env.FRONTEND_URL = "http://localhost:5173";

const { default: app } = await import("../app.js");
const { hashPassword, comparePassword } = await import("../src/utils/password.js");
const { default: ShortUrl } = await import("../src/models/shortUrl.model.js");
const { default: RefreshToken } = await import("../src/models/refreshToken.model.js");
const { default: User } = await import("../src/models/user.model.js");
const { hashToken } = await import("../src/utils/helper.js");
const { setRedisClientForTest } = await import("../src/config/redis.js");
const {
  CACHE_KEY_PREFIX,
  CLICKS_FLUSHING_KEY,
  CLICKS_HASH_KEY,
  flushPendingClicks,
  getPendingClicksForIds,
  invalidateShortUrlCache,
} = await import("../src/services/redirectCache.service.js");
const { default: bcrypt } = await import("bcryptjs");

const TEST_MONGO_URI =
  process.env.TEST_MONGO_URI || "mongodb://127.0.0.1:27017/urlshortner_ci_test";

describe("URL Shortener API", () => {
  before(async () => {
    await mongoose.connect(TEST_MONGO_URI);
    await mongoose.connection.dropDatabase();
  });

  after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  it("GET /health returns status ok", async () => {
    const res = await request(app).get("/health");
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { status: "ok" });
  });

  it("hashes passwords with scrypt while preserving legacy bcryptjs verification", async () => {
    const scryptHash = await hashPassword("Password123!");
    assert.ok(scryptHash.startsWith("scrypt$"));
    assert.equal(await comparePassword("Password123!", scryptHash), true);
    assert.equal(await comparePassword("WrongPass!", scryptHash), false);

    const legacyHash = await bcrypt.hash("LegacyPass123!", 4);
    assert.equal(await comparePassword("LegacyPass123!", legacyHash), true);
    assert.equal(await comparePassword("WrongPass!", legacyHash), false);
  });

  it("logs in and rejects registration for a legacy mixed-case email", async () => {
    const password = "LegacyPass123!";
    await User.create({
      name: "Legacy Case User",
      email: "Legacy.User@Example.com",
      password: await hashPassword(password),
    });

    const loginRes = await request(app).post("/api/auth/login").send({
      email: "legacy.user@example.com",
      password,
    });
    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.body.user.email, "Legacy.User@Example.com");

    const registerRes = await request(app).post("/api/auth/register").send({
      name: "Duplicate Case User",
      email: "LEGACY.USER@example.com",
      password,
    });
    assert.equal(registerRes.status, 409);
  });

  it("accepts non-empty login credentials without registration-specific limits", async () => {
    const invalidEmailRes = await request(app).post("/api/auth/login").send({
      email: "not-an-email",
      password: "Password123!",
    });
    assert.equal(invalidEmailRes.status, 401);

    const longPasswordRes = await request(app).post("/api/auth/login").send({
      email: "missing@example.com",
      password: "a".repeat(129),
    });
    assert.equal(longPasswordRes.status, 401);
  });

  it("validates URL input and creates anonymous short links with redirect", async () => {
    const badRes = await request(app).post("/api/create").send({ url: "not-a-url" });
    assert.equal(badRes.status, 400);

    const createRes = await request(app)
      .post("/api/create")
      .send({ url: "https://example.com/landing" });
    assert.equal(createRes.status, 201);
    assert.match(createRes.body.url, /^http:\/\/localhost:3000\/[A-Za-z0-9_-]+$/);

    const code = createRes.body.url.split("/").pop();
    const redirectRes = await request(app).get(`/${code}`);
    assert.equal(redirectRes.status, 302);
    assert.equal(redirectRes.headers.location, "https://example.com/landing");

    const missingRes = await request(app).get("/missing123");
    assert.equal(missingRes.status, 302);
    assert.equal(missingRes.headers.location, "http://localhost:5173/not-found");
  });

  it("supports register, login, me, custom slugs, expiry, pause/resume, edit, search, pagination, and delete", async () => {
    const agent = request.agent(app);
    const secondUserAgent = request.agent(app);

    // Register primary user
    const regRes = await agent.post("/api/auth/register").send({
      name: "Test User",
      email: "tester@example.com",
      password: "Password123!",
    });
    assert.equal(regRes.status, 201);
    assert.equal(regRes.body.user.email, "tester@example.com");

    // Current user check
    const meRes = await agent.get("/api/auth/me");
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.user.name, "Test User");

    // Reject reserved slug
    const reservedRes = await agent.post("/api/create").send({
      url: "https://example.com/reserved",
      slug: "dashboard",
    });
    assert.equal(reservedRes.status, 400);

    // Create custom slug with future expiry
    const futureIso = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    const customRes = await agent.post("/api/create").send({
      url: "https://example.com/docs",
      slug: "my-docs",
      expiresAt: futureIso,
    });
    assert.equal(customRes.status, 201);
    assert.equal(customRes.body.url, "http://localhost:3000/my-docs");

    // Create extra links to test search, status filter, and pagination
    for (let i = 1; i <= 5; i += 1) {
      const r = await agent.post("/api/create").send({
        url: `https://example.com/item-${i}`,
        slug: `item-${i}`,
      });
      assert.equal(r.status, 201);
    }

    const page1 = await agent.get("/api/urls").query({ page: 1, limit: 5 });
    assert.equal(page1.status, 200);
    assert.equal(page1.body.urls.length, 5);
    assert.equal(page1.body.pagination.total, 6);
    assert.equal(page1.body.pagination.totalPages, 2);

    const searchRes = await agent.get("/api/urls").query({ search: "my-docs", page: 1, limit: 5 });
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.urls.length, 1);
    const docsId = searchRes.body.urls[0].id;

    // Pause link and verify redirect blocks it
    const pauseRes = await agent.patch(`/api/urls/${docsId}`).send({ isActive: false });
    assert.equal(pauseRes.status, 200);
    assert.equal(pauseRes.body.url.isActive, false);

    const pausedRedirect = await request(app).get("/my-docs");
    assert.equal(pausedRedirect.status, 302);
    assert.equal(pausedRedirect.headers.location, "http://localhost:5173/not-found");

    // Edit destination, slug, and resume link
    const editRes = await agent.patch(`/api/urls/${docsId}`).send({
      url: "https://example.com/docs-v2",
      slug: "my-docs-v2",
      isActive: true,
    });
    assert.equal(editRes.status, 200);
    assert.equal(editRes.body.url.short, "my-docs-v2");

    const activeRedirect = await request(app).get("/my-docs-v2");
    assert.equal(activeRedirect.status, 302);
    assert.equal(activeRedirect.headers.location, "https://example.com/docs-v2");

    // Ownership isolation: second user cannot edit or delete first user's link
    await secondUserAgent.post("/api/auth/register").send({
      name: "Other User",
      email: "other@example.com",
      password: "Password123!",
    });
    const hijackDelete = await secondUserAgent.delete(`/api/urls/${docsId}`);
    assert.equal(hijackDelete.status, 404);

    // Owner deletes link
    const delRes = await agent.delete(`/api/urls/${docsId}`);
    assert.equal(delRes.status, 200);

    // Logout clears session
    const logoutRes = await agent.post("/api/auth/logout");
    assert.equal(logoutRes.status, 200);

    const meAfterLogout = await agent.get("/api/auth/me");
    assert.equal(meAfterLogout.status, 401);
  });

  it("rotates refresh tokens, detects token reuse, blocks token-type confusion, and revokes on logout", async () => {
    const email = "rotate@example.com";
    const regRes = await request(app).post("/api/auth/register").send({
      name: "Rotate User",
      email,
      password: "Password123!",
    });
    assert.equal(regRes.status, 201);

    const initialCookies = regRes.headers["set-cookie"] || [];
    const extractCookieValue = (cookies, name) => {
      const match = cookies.find((c) => c.startsWith(`${name}=`));
      return match ? match.split(";")[0].slice(name.length + 1) : null;
    };

    const refreshCookie1 = extractCookieValue(initialCookies, "refreshToken");
    const accessCookie1 = extractCookieValue(initialCookies, "accessToken");
    assert.ok(refreshCookie1, "expected refreshToken cookie on register");
    assert.ok(accessCookie1, "expected accessToken cookie on register");

    // Refresh token cannot be substituted as accessToken
    const confusedRes = await request(app)
      .get("/api/auth/me")
      .set("Cookie", [`accessToken=${refreshCookie1}`]);
    assert.equal(confusedRes.status, 401);

    // Rotate refresh token -> receives new access + refresh cookies
    const refreshRes = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", [`refreshToken=${refreshCookie1}`]);
    assert.equal(refreshRes.status, 200);
    assert.equal(refreshRes.body.user.email, email);

    const rotatedCookies = refreshRes.headers["set-cookie"] || [];
    const refreshCookie2 = extractCookieValue(rotatedCookies, "refreshToken");
    const accessCookie2 = extractCookieValue(rotatedCookies, "accessToken");
    assert.ok(refreshCookie2);
    assert.ok(accessCookie2);
    assert.notEqual(refreshCookie2, refreshCookie1);

    // Rotated access token authenticates /api/auth/me
    const meWithRotated = await request(app)
      .get("/api/auth/me")
      .set("Cookie", [`accessToken=${accessCookie2}`]);
    assert.equal(meWithRotated.status, 200);

    // Replaying already-used refreshCookie1 triggers family revocation
    const replayRes = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", [`refreshToken=${refreshCookie1}`]);
    assert.equal(replayRes.status, 401);

    // Because family was revoked on reuse, refreshCookie2 is also rejected
    const revokedNewRes = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", [`refreshToken=${refreshCookie2}`]);
    assert.equal(revokedNewRes.status, 401);

    // Fresh login creates a new session family, and logout revokes it
    const loginRes = await request(app).post("/api/auth/login").send({
      email,
      password: "Password123!",
    });
    assert.equal(loginRes.status, 200);
    const loginRefresh = extractCookieValue(loginRes.headers["set-cookie"] || [], "refreshToken");
    assert.ok(loginRefresh);

    const logoutRes = await request(app)
      .post("/api/auth/logout")
      .set("Cookie", [`refreshToken=${loginRefresh}`]);
    assert.equal(logoutRes.status, 200);

    const refreshAfterLogout = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", [`refreshToken=${loginRefresh}`]);
    assert.equal(refreshAfterLogout.status, 401);
  });

  it("enforces reserved slugs, email normalization, validation bounds, expiry boundary, and ownership", async () => {
    const ownerAgent = request.agent(app);
    const otherAgent = request.agent(app);

    // Mixed-case email registration normalizes and prevents duplicate casing accounts
    const regMixed = await ownerAgent.post("/api/auth/register").send({
      name: "Case User",
      email: "  CaseUser@Example.com  ",
      password: "Password123!",
    });
    assert.equal(regMixed.status, 201);
    assert.equal(regMixed.body.user.email, "caseuser@example.com");

    const dupUpper = await request(app).post("/api/auth/register").send({
      name: "Duplicate User",
      email: "CASEUSER@example.com",
      password: "Password123!",
    });
    assert.equal(dupUpper.status, 409);

    const loginLower = await ownerAgent.post("/api/auth/login").send({
      email: "caseuser@example.com",
      password: "Password123!",
    });
    assert.equal(loginLower.status, 200);

    // Reject all reserved slugs including not-found
    for (const reserved of ["auth", "dashboard", "not-found", "api", "health", "NOT-FOUND"]) {
      const res = await ownerAgent.post("/api/create").send({
        url: "https://example.com/path",
        slug: reserved,
      });
      assert.equal(res.status, 400, `Expected 400 for reserved slug ${reserved}`);
    }

    // Reject URLs with embedded credentials, unsupported protocols, or malformed JSON / oversized body
    const credUrlRes = await ownerAgent.post("/api/create").send({
      url: "https://user:secret@example.com/private",
    });
    assert.equal(credUrlRes.status, 400);

    const jsUrlRes = await ownerAgent.post("/api/create").send({
      url: "javascript:alert(1)",
    });
    assert.equal(jsUrlRes.status, 400);

    const oversizedRes = await ownerAgent.post("/api/create").send({
      url: `https://example.com/${"a".repeat(12000)}`,
    });
    assert.equal(oversizedRes.status, 413);

    // Create a valid URL and verify strict query/param/update validation & IDOR protection
    const created = await ownerAgent.post("/api/create").send({
      url: "https://example.com/owned",
      slug: "owned-link",
    });
    assert.equal(created.status, 201);

    const listRes = await ownerAgent.get("/api/urls").query({ search: "owned-link" });
    assert.equal(listRes.status, 200);
    const linkId = listRes.body.urls[0].id;

    // Invalid pagination, status, and sort queries rejected with 400
    for (const query of [
      { page: "0" },
      { page: "-2" },
      { page: "abc" },
      { page: "1001" },
      { limit: "0" },
      { limit: "51" },
      { status: "unknown" },
      { sort: "random" },
    ]) {
      const badQueryRes = await ownerAgent.get("/api/urls").query(query);
      assert.equal(badQueryRes.status, 400, `Expected 400 for query ${JSON.stringify(query)}`);
    }

    // Invalid ObjectId and unexpected update field rejected with 400
    const badIdPatch = await ownerAgent.patch("/api/urls/not-an-objectid").send({ isActive: false });
    assert.equal(badIdPatch.status, 400);

    const badFieldPatch = await ownerAgent.patch(`/api/urls/${linkId}`).send({ clicks: 9999 });
    assert.equal(badFieldPatch.status, 400);

    // Cross-user PATCH returns 404 (IDOR protection)
    await otherAgent.post("/api/auth/register").send({
      name: "Second User",
      email: "second@example.com",
      password: "Password123!",
    });
    const hijackPatch = await otherAgent
      .patch(`/api/urls/${linkId}`)
      .send({ url: "https://evil.example.com" });
    assert.equal(hijackPatch.status, 404);

    // Expired link blocks redirect and does not increment clicks
    await ShortUrl.updateOne({ _id: linkId }, { $set: { expiresAt: new Date(Date.now() - 1000) } });
    const expiredRedirect = await request(app).get("/owned-link");
    assert.equal(expiredRedirect.status, 302);
    assert.equal(expiredRedirect.headers.location, "http://localhost:5173/not-found");

    const afterExpired = await ShortUrl.findById(linkId);
    assert.equal(afterExpired.clicks, 0);
  });

  it("handles concurrent refreshes, replacement-insert failures, expired tokens, and deleted users", async (t) => {
    const extractCookieValue = (cookies, name) => {
      const match = (cookies || []).find((c) => c.startsWith(`${name}=`));
      return match ? match.split(";")[0].slice(name.length + 1) : null;
    };

    const regRes = await request(app).post("/api/auth/register").send({
      name: "Concurrent User",
      email: "concurrent@example.com",
      password: "Password123!",
    });
    assert.equal(regRes.status, 201);

    const token1 = extractCookieValue(regRes.headers["set-cookie"], "refreshToken");
    assert.ok(token1);

    // 1. Concurrent refresh requests coalesce without triggering false reuse revocation
    const [r1, r2] = await Promise.all([
      request(app).post("/api/auth/refresh").set("Cookie", [`refreshToken=${token1}`]),
      request(app).post("/api/auth/refresh").set("Cookie", [`refreshToken=${token1}`]),
    ]);
    assert.equal(r1.status, 200);
    assert.equal(r2.status, 200);

    const token2 = extractCookieValue(r1.headers["set-cookie"], "refreshToken");
    assert.ok(token2);
    assert.equal(token2, extractCookieValue(r2.headers["set-cookie"], "refreshToken"));
    assert.notEqual(token2, token1);

    // 2. Partial-failure rollback: simulate RefreshToken.create failing once
    const originalCreate = RefreshToken.create.bind(RefreshToken);
    let failOnce = true;
    t.mock.method(RefreshToken, "create", async (...args) => {
      if (failOnce) {
        failOnce = false;
        throw new Error("Simulated DB insert failure");
      }
      return originalCreate(...args);
    });

    const failedRefreshRes = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", [`refreshToken=${token2}`]);
    assert.equal(failedRefreshRes.status, 500);
    assert.equal(
      extractCookieValue(failedRefreshRes.headers["set-cookie"], "refreshToken"),
      null,
      "transient 500 should not clear client refresh cookie",
    );

    // Because rotation was rolled back, token2 still rotates cleanly on retry
    const retryRes = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", [`refreshToken=${token2}`]);
    assert.equal(retryRes.status, 200);
    const token3 = extractCookieValue(retryRes.headers["set-cookie"], "refreshToken");
    assert.ok(token3);

    // 3. Expired refresh token record is rejected and family is revoked
    await RefreshToken.updateOne(
      { tokenHash: hashToken(token3) },
      { $set: { expiresAt: new Date(Date.now() - 1000) } },
    );
    const expiredTokenRes = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", [`refreshToken=${token3}`]);
    assert.equal(expiredTokenRes.status, 401);

    // 4. Refresh fails with 401 and revokes token family when user has been deleted
    const deletedReg = await request(app).post("/api/auth/register").send({
      name: "Deleted User",
      email: "deleted@example.com",
      password: "Password123!",
    });
    assert.equal(deletedReg.status, 201);
    const deletedUserToken = extractCookieValue(deletedReg.headers["set-cookie"], "refreshToken");
    await User.deleteOne({ email: "deleted@example.com" });

    const refreshDeletedUser = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", [`refreshToken=${deletedUserToken}`]);
    assert.equal(refreshDeletedUser.status, 401);

    const storedAfterDelete = await RefreshToken.findOne({ tokenHash: hashToken(deletedUserToken) });
    assert.ok(storedAfterDelete.revokedAt instanceof Date);
  });

  it("uses Redis read-through redirect cache, negative cache, click buffering, invalidation, and fail-open fallback", async (t) => {
    const store = new Map();
    const hashes = new Map();
    let failGet = false;
    let failDel = false;
    let failHIncrByMode = null; // null | "deterministic" | "ambiguous-after-apply"

    const fakeRedis = {
      isReady: true,
      async get(key) {
        if (failGet) throw new Error("Simulated Redis outage");
        return store.has(key) ? store.get(key) : null;
      },
      async set(key, value) {
        store.set(key, value);
        return "OK";
      },
      async del(keys) {
        if (failDel) throw new Error("Simulated Redis del failure");
        const list = Array.isArray(keys) ? keys : [keys];
        let count = 0;
        for (const k of list) {
          if (store.delete(k)) count += 1;
          if (hashes.delete(k)) count += 1;
        }
        return count;
      },
      async hDel(key, fields) {
        const map = hashes.get(key);
        if (!map) return 0;
        const list = Array.isArray(fields) ? fields : [fields];
        let count = 0;
        for (const f of list) {
          if (map.delete(f)) count += 1;
        }
        if (map.size === 0) hashes.delete(key);
        return count;
      },
      async exists(key) {
        return store.has(key) || hashes.has(key) ? 1 : 0;
      },
      async hIncrBy(key, field, delta) {
        if (failHIncrByMode === "deterministic") {
          const err = new Error("READONLY You can't write against a read only replica.");
          throw err;
        }
        const map = hashes.get(key) || new Map();
        const next = (map.get(field) || 0) + delta;
        map.set(field, next);
        hashes.set(key, map);
        if (failHIncrByMode === "ambiguous-after-apply") {
          throw new Error("Socket closed unexpectedly");
        }
        return next;
      },
      async hmGet(key, fields) {
        const map = hashes.get(key) || new Map();
        return fields.map((f) => (map.has(f) ? String(map.get(f)) : null));
      },
      async rename(oldKey, newKey) {
        if (!hashes.has(oldKey)) throw new Error("ERR no such key");
        hashes.set(newKey, hashes.get(oldKey));
        hashes.delete(oldKey);
        return "OK";
      },
      async renameNX(oldKey, newKey) {
        if (!hashes.has(oldKey)) throw new Error("ERR no such key");
        if (hashes.has(newKey)) return false;
        hashes.set(newKey, hashes.get(oldKey));
        hashes.delete(oldKey);
        return true;
      },
      async hGetAll(key) {
        const map = hashes.get(key);
        if (!map) return {};
        return Object.fromEntries([...map.entries()].map(([k, v]) => [k, String(v)]));
      },
    };

    const redirectKey = (slug) => `${CACHE_KEY_PREFIX}${slug}`;

    setRedisClientForTest(fakeRedis);
    try {
      const agent = request.agent(app);
      await agent.post("/api/auth/register").send({
        name: "Cache User",
        email: "cache@example.com",
        password: "Password123!",
      });

      // 1. Missing slug gets negative-cached under redirect namespace
      const missRes = await request(app).get("/cache-later");
      assert.equal(missRes.status, 302);
      assert.equal(store.get(redirectKey("cache-later")), "__NOT_FOUND__");

      // 2. Creating that slug invalidates the negative cache immediately
      const createRes = await agent.post("/api/create").send({
        url: "https://example.com/cached",
        slug: "cache-later",
      });
      assert.equal(createRes.status, 201);
      assert.equal(store.has(redirectKey("cache-later")), false);

      // 3. First redirect warms cache with immutable doc id; second hits cache and buffers by id
      const hit1 = await request(app).get("/cache-later");
      const hit2 = await request(app).get("/cache-later");
      assert.equal(hit1.status, 302);
      assert.equal(hit1.headers.location, "https://example.com/cached");
      assert.equal(hit2.status, 302);

      const docBeforeFlush = await ShortUrl.findOne({ short: "cache-later" });
      assert.equal(docBeforeFlush.clicks, 0);
      const docId = String(docBeforeFlush._id);
      const cachedPayload = JSON.parse(store.get(redirectKey("cache-later")));
      assert.equal(cachedPayload.id, docId);
      assert.equal(hashes.get(CLICKS_HASH_KEY)?.get(docId), 2);

      // Null-prototype pending clicks map avoids inherited property lookups
      const pendingMap = await getPendingClicksForIds([docId, "toString"]);
      assert.equal(Object.getPrototypeOf(pendingMap), null);
      assert.equal(pendingMap[docId], 2);

      const dashboardBeforeFlush = await agent.get("/api/urls").query({ search: "cache-later" });
      assert.equal(dashboardBeforeFlush.body.urls[0].clicks, 2);

      // 4. Click-based sorting incorporates buffered Redis clicks before pagination
      await agent.post("/api/create").send({
        url: "https://example.com/lower",
        slug: "cache-lower",
      });
      const sortedRes = await agent.get("/api/urls").query({ sort: "clicks", page: 1, limit: 1 });
      assert.equal(sortedRes.status, 200);
      assert.equal(sortedRes.body.urls[0].short, "cache-later");
      assert.equal(sortedRes.body.urls[0].clicks, 2);

      // 5. Flush persists accumulated clicks into MongoDB and clears Redis hash
      const flushResult = await flushPendingClicks();
      assert.equal(flushResult.flushed, 2);
      const docAfterFlush = await ShortUrl.findById(docId);
      assert.equal(docAfterFlush.clicks, 2);

      // 6. Renaming slug preserves immutable doc-id click attribution and invalidates both keys
      await request(app).get("/cache-later");
      assert.equal(hashes.get(CLICKS_HASH_KEY)?.get(docId), 1);
      const renameRes = await agent
        .patch(`/api/urls/${docId}`)
        .send({ slug: "cache-renamed" });
      assert.equal(renameRes.status, 200);
      assert.equal(renameRes.body.url.clicks, 3);
      assert.equal(store.has(redirectKey("cache-later")), false);
      await flushPendingClicks();
      const renamedDoc = await ShortUrl.findById(docId);
      assert.equal(renamedDoc.clicks, 3);

      // 7. Pause invalidates cache and blocks redirects (even when del fails initially)
      await request(app).get("/cache-renamed");
      assert.ok(store.has(redirectKey("cache-renamed")));
      failDel = true;
      const pauseRes = await agent.patch(`/api/urls/${docId}`).send({ isActive: false });
      assert.equal(pauseRes.status, 200);
      // Pending invalidation falls back to MongoDB instead of serving stale destination
      const pausedWhileDelFailing = await request(app).get("/cache-renamed");
      assert.equal(pausedWhileDelFailing.status, 302);
      assert.equal(pausedWhileDelFailing.headers.location, "http://localhost:5173/not-found");
      failDel = false;
      await invalidateShortUrlCache("cache-renamed");
      assert.equal(store.has(redirectKey("cache-renamed")), false);

      // 8. Deterministic hIncrBy failure falls back to MongoDB; ambiguous lost-reply does NOT double-count
      await agent.patch(`/api/urls/${docId}`).send({ isActive: true });
      await flushPendingClicks();
      const beforeErrClicks = (await ShortUrl.findById(docId)).clicks;

      failHIncrByMode = "deterministic";
      await request(app).get("/cache-renamed");
      assert.equal((await ShortUrl.findById(docId)).clicks, beforeErrClicks + 1);

      failHIncrByMode = "ambiguous-after-apply";
      await request(app).get("/cache-renamed");
      failHIncrByMode = null;
      await flushPendingClicks();
      assert.equal((await ShortUrl.findById(docId)).clicks, beforeErrClicks + 2);

      // 9. Detached flushing batch recovery & partial bulkWrite error re-queueing only failed entries
      const otherDoc = await ShortUrl.findOne({ short: "cache-lower" });
      const otherId = String(otherDoc._id);
      hashes.set(
        CLICKS_FLUSHING_KEY,
        new Map([
          [docId, "2"],
          [otherId, "5"],
        ]),
      );

      const beforePartial = {
        primary: (await ShortUrl.findById(docId)).clicks,
        other: (await ShortUrl.findById(otherId)).clicks,
      };
      const originalBulkWrite = ShortUrl.bulkWrite.bind(ShortUrl);
      const mockBulk = t.mock.method(ShortUrl, "bulkWrite", async (ops, opts) => {
        // Commit only the second op, report index 0 as failed.
        await originalBulkWrite([ops[1]], opts);
        const partialErr = new Error("Simulated partial bulk write failure");
        partialErr.writeErrors = [{ index: 0, errmsg: "Transient write error" }];
        throw partialErr;
      });
      const partialFlush = await flushPendingClicks();
      mockBulk.mock.restore();
      assert.ok(partialFlush.error);
      assert.equal((await ShortUrl.findById(otherId)).clicks, beforePartial.other + 5);
      assert.equal((await ShortUrl.findById(docId)).clicks, beforePartial.primary);
      assert.equal(hashes.get(CLICKS_HASH_KEY)?.get(docId), 2);
      assert.equal(hashes.has(CLICKS_FLUSHING_KEY), false);

      // Retry flushes only the requeued failed entry
      await flushPendingClicks();
      assert.equal((await ShortUrl.findById(docId)).clicks, beforePartial.primary + 2);

      // 10. Cleanup failure after DB commit retries del without replaying committed counts
      const beforeCleanupFail = (await ShortUrl.findById(docId)).clicks;
      hashes.set(CLICKS_HASH_KEY, new Map([[docId, "3"]]));
      failDel = true;
      await flushPendingClicks();
      assert.equal((await ShortUrl.findById(docId)).clicks, beforeCleanupFail + 3);
      assert.equal(hashes.has(CLICKS_FLUSHING_KEY), true);
      failDel = false;
      await flushPendingClicks();
      assert.equal((await ShortUrl.findById(docId)).clicks, beforeCleanupFail + 3);
      assert.equal(hashes.has(CLICKS_FLUSHING_KEY), false);

      // 11. Fail-open: when Redis GET errors, redirect still falls back to MongoDB
      failGet = true;
      const fallbackRedirect = await request(app).get("/cache-renamed");
      assert.equal(fallbackRedirect.status, 302);
      assert.equal(fallbackRedirect.headers.location, "https://example.com/cached");
      failGet = false;

      // 12. Delete removes cached entry
      store.set(
        redirectKey("cache-renamed"),
        JSON.stringify({ id: docId, full: "https://example.com/cached", isActive: true, expiresAt: null }),
      );
      const deleteRes = await agent.delete(`/api/urls/${docId}`);
      assert.equal(deleteRes.status, 200);
      assert.equal(store.has(redirectKey("cache-renamed")), false);
    } finally {
      setRedisClientForTest(null);
    }
  });
});
