# Shortli

**Short links. More possibilities.**

A simpler way to shorten, manage, and share your links. Shortli is a full-stack URL shortener built with a layered **Express 5 + MongoDB** REST API and a minimalist, mobile-first **React 19 + Vite** workspace.

- **Live App (Vercel):** https://url-sml.vercel.app
- **API Base (Render):** https://url-shortner-backend-zaeh.onrender.com
- **Health Check:** https://url-shortner-backend-zaeh.onrender.com/health

---

## Features

- **Public Shortening (`/`):** Generate 7-character `nanoid` short links without signing in, with instant Copy (plus error/fallback handling) and client-side QR code PNG export.
- **Custom Slugs & Expiration:** Authenticated users can define custom aliases (`2–40` alphanumeric, `-`, or `_` characters) with reserved-route protection (`auth`, `dashboard`, `not-found`, `api`, `health`) and optional future expiration timestamps (`expiresAt`).
- **Hardened Cookie-Based Auth:** Sign up, sign in, silently refresh, and log out via first-party `httpOnly` JWT cookies (`15m` access token on `/`, `7d` rotating refresh token scoped to `/api/auth` with SHA-256 hashed MongoDB persistence and reuse/family revocation detection). Passwords are hashed asynchronously with `crypto.scrypt` (with automatic backward compatibility for legacy `bcryptjs` hashes).
- **Protected Shortli Workspace (`/dashboard`):**
  - TanStack Router `beforeLoad` guard validates `/api/auth/me` via TanStack Query cache before rendering; authenticated visitors to `/auth` redirect straight to `/dashboard`.
  - Dedicated desktop sidebar + slim mobile header, with real API-backed summary metrics (`Total` / `Matching` links, plus current-page active, paused/expired, and click counts).
  - Responsive link list: hairline desktop table and dedicated mobile cards below `768px`.
  - **QR Code Generator (`qrcode.react`):** Preview and download any short link as a PNG.
  - **Pause / Resume, Edit & Delete:** Toggle link active status (`isActive`), edit destination URL/slug/expiry, or permanently delete links with accessible confirmation modals (focus trap, focus restoration, `Escape`, body scroll lock) and toast notifications.
  - **Search, Filter, Sort & Pagination:** Debounced search across destinations and slugs, status filtering (`all` / `active` / `paused` / `expired`), sorting (`newest` / `clicks` / `oldest`), and bounded paginated results (`page` `1..1000`, `limit` `1..50`).
- **First-Party Proxy & Short Domain Rewrites:** `Frontend/vercel.json` proxies `/api/:path*` and `/:id` requests through `https://url-sml.vercel.app` to Render so shared links stay short and auth cookies remain first-party across mobile Safari and strict browsers.
- **Production Hardening:** Early `dotenv` bootstrap + startup env validation, centralized Zod request/query validation, `helmet` security headers, `10kb` JSON/URL-encoded body caps, IP rate limiting (`express-rate-limit`), strict `http:`/`https:` URL parsing (rejecting embedded credentials), email case normalization, MongoDB indexing (`short` unique, `user` indexed, TTL index on refresh tokens), `trust proxy`, `/not-found` redirect handling, and graceful `SIGTERM`/`SIGINT` shutdown.
- **Automated Testing & CI:** Backend integration suite (`node --test` + `supertest` against `mongo:7`) and frontend unit/component suite (`vitest` + React Testing Library) run in GitHub Actions on every push/PR to `main`.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 6, Tailwind CSS v4, TanStack Router, TanStack Query, Redux Toolkit, Axios, `qrcode.react`, `lucide-react` |
| **Backend** | Node.js (ESM), Express 5, Mongoose 9, MongoDB, `zod`, `jsonwebtoken`, native `crypto.scrypt` (with `bcryptjs` fallback), `nanoid`, `helmet`, `express-rate-limit` |
| **Testing & CI** | `node:test`, `supertest`, Vitest, React Testing Library, GitHub Actions (`mongo:7` service container), `autocannon` |
| **Deployment** | Vercel (Frontend + `/api` & `/:id` rewrites), Render (Backend), MongoDB Atlas (Database) |

---

## Architecture & Project Structure

```text
URL-Shortner/
├── .github/workflows/ci.yml           # GitHub Actions CI (Backend tests + Frontend tests & build)
├── Backend/
│   ├── app.js                         # Express app export, middleware, routes, graceful shutdown
│   ├── tests/
│   │   └── api.test.js                # Supertest + node:test API integration suite
│   └── src/
│       ├── config/                    # env.js (dotenv + validation), config.js (cookies), db.config.js
│       ├── controller/                # Request/response handlers (auth, shortUrl)
│       ├── dao/                       # MongoDB data-access queries (shortUrl, user, refreshToken)
│       ├── middleware/                # authMiddleware, validateRequest (Zod), rateLimiter
│       ├── models/                    # Mongoose schemas (User, ShortUrl, RefreshToken)
│       ├── routes/                    # /api/auth, /api/create, /api/urls
│       ├── services/                  # Business logic, slug/expiry rules, token rotation
│       ├── utils/                     # attachUser, scrypt/bcrypt adapter, JWT helpers, errorHandler
│       └── validators/                # schemas.js (Zod request & query schemas)
└── Frontend/
    ├── index.html                     # Shortli title, favicon & Open Graph metadata
    ├── public/                        # favicon.svg, logo-mark.svg, logo.svg
    ├── vercel.json                    # First-party /api proxy, /:id rewrites, SPA fallback
    ├── vite.config.js
    └── src/
        ├── main.jsx                   # Redux Provider, QueryClientProvider, RouterProvider
        ├── index.css                  # Tailwind v4 @theme Shortli design tokens
        ├── RootLayout.jsx             # Marketing Navbar/Footer shell & session-expiry handler
        ├── api/                       # shortUrl.api.js, user.api.js
        ├── hooks/                     # useModalAccessibility.js (focus trap, restore, scroll lock)
        ├── components/
        │   ├── ui/                    # BrandMark (s. + shortli), Button, Input
        │   ├── UserUrl/               # Modular dashboard hooks & UI (table, mobile list, toolbar, stats, pagination)
        │   └── ...                    # Navbar, Footer, UrlForm, ShortUrlResult, UrlActionsMenu, modals, Toast
        ├── pages/                     # HomePage, AuthPage, DashboardPage, NotFoundPage
        ├── routing/                   # TanStack Router route tree & auth guards
        ├── store/                     # Redux Toolkit store & authSlice
        ├── tests/                     # Vitest + React Testing Library test suites
        └── utils/                     # axiosInstance (single-flight 401 refresh), clipboard, checkAuth
```

---

## API Reference

| Method | Endpoint | Auth | Rate Limit | Description |
|---|---|---|---|---|
| `GET` | `/health` | Public | — | Health check (`{ "status": "ok" }`) |
| `POST` | `/api/create` | Optional | `30 req / 15m` | Create short URL (`{ url, slug?, expiresAt? }`) |
| `GET` | `/:id` | Public | — | Atomically increment `clicks` and redirect (`302`) if active and unexpired |
| `POST` | `/api/auth/register` | Public | `15 req / 15m` | Register user and set `accessToken` (`15m`) + `refreshToken` (`7d`) cookies |
| `POST` | `/api/auth/login` | Public | `15 req / 15m` | Authenticate user and set `accessToken` + `refreshToken` cookies |
| `POST` | `/api/auth/refresh` | Refresh cookie | `60 req / 15m` | Rotate refresh token and issue fresh `accessToken` + `refreshToken` cookies |
| `POST` | `/api/auth/logout` | Public | — | Revoke refresh token family and clear both auth cookies |
| `GET` | `/api/auth/me` | Required | — | Return current authenticated user |
| `GET` | `/api/urls` | Required | — | Paginated user links (`?search=&status=&sort=&page=&limit=`) |
| `PATCH` | `/api/urls/:id` | Required | — | Update destination `url`, `slug`, `expiresAt`, or `isActive` |
| `DELETE` | `/api/urls/:id` | Required | — | Delete a short URL owned by the authenticated user |

---

## Environment Variables

### Backend (`Backend/.env`)

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/urlshortner
REDIS_URL=redis://localhost:6379
JWT_SECRET=your_long_random_secret
JWT_REFRESH_SECRET=your_separate_long_random_refresh_secret
APP_URL=http://localhost:3000
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

- `REDIS_URL` is optional. When configured, `GET /:id` uses a Redis read-through cache (with `60s` negative caching and write-behind click buffering flushed every `10s` and on graceful shutdown). When unset or unavailable, redirects fail open to atomic MongoDB queries.
- `JWT_REFRESH_SECRET` is optional and falls back to `JWT_SECRET` if omitted.
- In production on Render, set `NODE_ENV=production` (enables `secure: true` cookies and redacts raw `500` error messages), `APP_URL=https://url-sml.vercel.app`, and `FRONTEND_URL=https://url-sml.vercel.app`.

### Frontend (`Frontend/.env`)

```env
VITE_API_URL=http://localhost:3000
```

- In production on Vercel, leave `VITE_API_URL` unset so Axios uses same-origin `/api/...` paths proxied by `Frontend/vercel.json`.

---

## Local Setup & Testing

### Prerequisites
- Node.js 22+ (or 18+) and npm
- MongoDB (local instance or MongoDB Atlas URI)

### 1. Backend

```bash
cd Backend
npm install
npm run dev      # Start dev server (npm start for production)
npm test         # Run integration tests (requires MongoDB or TEST_MONGO_URI)
```

### 2. Frontend

```bash
cd Frontend
npm install
npm run dev      # Start Vite dev server
npm test         # Run Vitest unit & component tests
npm run build    # Build production bundle
```

### 3. Docker Compose (Backend + MongoDB + Redis)

```bash
docker compose up --build
```

Builds `Backend/Dockerfile` and starts the API on `http://localhost:3000` alongside `mongo:7` and `redis:7-alpine` with health checks and persistent volumes.

### 4. Real Redis Integration Tests (Isolated Stack)

Run against disposable `mongo:7` (`127.0.0.1:27018`) and `redis:7-alpine` (`127.0.0.1:6380`) containers without touching your development Compose stack or production credentials:

```bash
# Bash / Git Bash (from repo root)
docker compose -p shortli-it -f compose.redis-test.yml up -d --wait
docker compose -p shortli-it -f compose.redis-test.yml exec -T redis redis-cli ping
TEST_REDIS_URL=redis://127.0.0.1:6380/0 \
TEST_MONGO_URI=mongodb://127.0.0.1:27018/shortli_redis_test \
npm --prefix Backend run test:redis
docker compose -p shortli-it -f compose.redis-test.yml down -v
```

```powershell
# PowerShell (from repo root)
docker compose -p shortli-it -f compose.redis-test.yml up -d --wait
try {
  $env:TEST_REDIS_URL = "redis://127.0.0.1:6380/0"
  $env:TEST_MONGO_URI = "mongodb://127.0.0.1:27018/shortli_redis_test"
  npm --prefix Backend run test:redis
} finally {
  docker compose -p shortli-it -f compose.redis-test.yml down -v
}
```

#### Troubleshooting
- **Occupied ports (`27018` or `6380`):** Stop the conflicting process or previous test stack (`docker compose -p shortli-it -f compose.redis-test.yml down -v`) before running. Never reuse an unknown running database.
- **Docker unavailable:** Start Docker Desktop (or the Docker daemon) and confirm `docker info` succeeds before launching `compose.redis-test.yml`.
- **Failed reconnect after outage test:** Test `05` stops `redis`, verifies fail-open MongoDB redirects, restarts `redis`, and polls up to `20s` for the original `node-redis` client to reconnect. If it times out, inspect `docker compose -p shortli-it -f compose.redis-test.yml logs redis` and check `reconnectStrategy` in `Backend/src/config/redis.js`.

---

## Performance & Load-Test Benchmarks

Measured locally using `autocannon` against an isolated Node.js + local MongoDB test instance (`NODE_ENV=test` to bypass IP rate limits):

| Endpoint | Workload | Concurrency | Avg Throughput | p50 Latency | p99 Latency | Errors |
|---|---|---:|---:|---:|---:|---:|
| `GET /health` | Baseline (`5s`) | 50 | `2,193 req/s` | `18 ms` | `73 ms` | `0` |
| `GET /:id` | Redirect load (`5s`) | 25 | `1,028.41 req/s` | `23 ms` | `39 ms` | `0` |
| `GET /:id` | Redirect stress (`8s`) | 150 | `1,156.38 req/s` | `125 ms` | `200 ms` | `0` |
| `POST /api/create` | Write load (`5s`) | 25 | `1,000.2 req/s` | `23 ms` | `37 ms` | `0` |
| `POST /api/create` | Write stress (`8s`) | 100 | `1,090.13 req/s` | `90 ms` | `131 ms` | `0` |
| `POST /api/auth/login` | Auth stress (`8s`, legacy `bcryptjs`) | 25 | `6.25 req/s` | `2,811 ms` | `5,089 ms` | `0` |
| `POST /api/auth/login` | Auth stress (`8s`, async `crypto.scrypt`) | 25 | `37.25 req/s` | `648 ms` | `819 ms` | `0` |
