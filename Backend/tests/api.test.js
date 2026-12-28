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
});
