# URL Shortener

A full-stack URL shortener built with a layered **Express 5 + MongoDB** REST API and a mobile-first **React 19 + Vite** client. Supports anonymous shortening, first-party `httpOnly` JWT cookie auth, custom slugs, QR code PNG downloads, link expiration, pause/resume controls, editing/deletion, and dashboard search/filtering/pagination.

- **Live App (Vercel):** https://url-sml.vercel.app
- **API Base (Render):** https://url-shortner-backend-zaeh.onrender.com
- **Health Check:** https://url-shortner-backend-zaeh.onrender.com/health

---

## Features

- **Public Shortening (`/`):** Generate 7-character `nanoid` short links without signing in, with instant Copy and QR Code preview/download.
- **Custom Slugs & Expiration:** Authenticated users can define custom aliases (`2–40` alphanumeric, `-`, or `_` characters) with reserved-route protection (`auth`, `dashboard`, `not-found`, `api`, `health`) and optional future expiration timestamps (`expiresAt`).
- **Cookie-Based Auth:** Sign up, sign in, and log out via `httpOnly` JWT cookies (`1h` expiry, `sameSite: "lax"`). Passwords are hashed asynchronously on Node's libuv worker threads using `crypto.scrypt` (with automatic backward compatibility for legacy `bcryptjs` hashes).
- **Mobile-First Protected Dashboard (`/dashboard`):**
  - TanStack Router `beforeLoad` guard validates `/api/auth/me` via TanStack Query cache before rendering.
  - Responsive layout: compact mobile cards below `768px` and a clean fixed-layout table on tablet/desktop.
  - **QR Code Generator (`qrcode.react`):** Preview and download any short link as a PNG.
  - **Pause / Resume, Edit & Delete:** Toggle link active status (`isActive`), edit destination URL/slug/expiry, or permanently delete links with confirmation modals and toast notifications.
  - **Search, Filter, Sort & Pagination:** Debounced search across destination URLs and slugs, status filtering (`all` / `active` / `paused` / `expired`), sorting (`newest` / `clicks` / `oldest`), and paginated results.
- **First-Party Proxy & Short Domain Rewrites:** `Frontend/vercel.json` proxies `/api/:path*` and `/:id` requests through `https://url-sml.vercel.app` to Render so shared links stay short and auth cookies remain first-party across mobile Safari and strict browsers.
- **Production Hardening:** `helmet` security headers, `10kb` JSON/URL-encoded body caps, IP rate limiting (`express-rate-limit`), server-side `http:`/`https:` URL validation, MongoDB indexing (`short` unique, `user` indexed), `trust proxy`, `/not-found` redirect handling, and graceful `SIGTERM`/`SIGINT` shutdown.
- **Automated Testing & CI:** Integration test suite (`node --test` + `supertest`) and GitHub Actions workflow running backend API tests (against a `mongo:7` service container) and frontend production builds on every push/PR to `main`.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 6, Tailwind CSS v4, TanStack Router, TanStack Query, Redux Toolkit, Axios, `qrcode.react`, `lucide-react` |
| **Backend** | Node.js (ESM), Express 5, Mongoose 9, MongoDB, `jsonwebtoken`, native `crypto.scrypt` (with `bcryptjs` fallback), `nanoid`, `helmet`, `express-rate-limit` |
| **Testing & CI** | `node:test`, `supertest`, GitHub Actions (`mongo:7` service container), `autocannon` |
| **Deployment** | Vercel (Frontend + `/api` & `/:id` rewrites), Render (Backend), MongoDB Atlas (Database) |

---

## Architecture & Project Structure

```text
URL-Shortner/
├── .github/workflows/ci.yml           # GitHub Actions CI (Backend tests + Frontend build)
├── Backend/
│   ├── app.js                         # Express app export, middleware, routes, graceful shutdown
│   ├── tests/
│   │   └── api.test.js                # Supertest + node:test API integration suite
│   └── src/
│       ├── config/
│       │   ├── config.js              # Environment-aware httpOnly cookie options
│       │   └── db.config.js           # Mongoose connection setup
│       ├── controller/                # Request/response handlers (auth, shortUrl)
│       ├── dao/                       # MongoDB data-access queries & pagination
│       ├── middleware/                # authMiddleware (JWT) & rateLimiter (skipped in test env)
│       ├── models/                    # Mongoose schemas (User, ShortUrl)
│       ├── routes/                    # /api/auth, /api/create, /api/urls
│       ├── services/                  # Business logic, slug & expiry validation
│       └── utils/                     # attachUser, scrypt/bcrypt password adapter, JWT, errorHandler, wrapAsync
└── Frontend/
    ├── index.html
    ├── vercel.json                    # First-party /api proxy, /:id rewrites, SPA fallback
    ├── vite.config.js
    └── src/
        ├── main.jsx                   # Redux Provider, QueryClientProvider, RouterProvider
        ├── RootLayout.jsx             # Navbar, Outlet, footer, session hydration
        ├── api/                       # shortUrl.api.js, user.api.js
        ├── components/                # Navbar, UrlForm, ShortUrlResult, UserUrl, UrlMobileCard,
        │                              # UrlActionsMenu, QrCodeButton, QrCodeModal, EditUrlModal,
        │                              # DeleteUrlModal, Toast, LoginForm, RegisterForm
        ├── pages/                     # HomePage, AuthPage, DashboardPage, NotFoundPage
        ├── routing/                   # TanStack Router route tree & checkAuth guard
        ├── store/                     # Redux Toolkit store & authSlice
        └── utils/                     # axiosInstance (withCredentials + error interceptor), checkAuth
```

---

## API Reference

| Method | Endpoint | Auth | Rate Limit | Description |
|---|---|---|---|---|
| `GET` | `/health` | Public | — | Health check (`{ "status": "ok" }`) |
| `POST` | `/api/create` | Optional | `30 req / 15m` | Create short URL (`{ url, slug?, expiresAt? }`) |
| `GET` | `/:id` | Public | — | Increment `clicks` and redirect (`302`) if active and unexpired |
| `POST` | `/api/auth/register` | Public | `15 req / 15m` | Register user and set `accessToken` cookie |
| `POST` | `/api/auth/login` | Public | `15 req / 15m` | Authenticate user and set `accessToken` cookie |
| `POST` | `/api/auth/logout` | Public | — | Clear `accessToken` cookie |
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
JWT_SECRET=your_long_random_secret
APP_URL=http://localhost:3000
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

- In production on Render, set `NODE_ENV=production` (enables `secure: true` cookies), `APP_URL=https://url-sml.vercel.app`, and `FRONTEND_URL=https://url-sml.vercel.app`.

### Frontend (`Frontend/.env`)

```env
VITE_API_URL=http://localhost:3000
```

- In production on Vercel, leave `VITE_API_URL` unset so Axios uses same-origin `/api/...` paths proxied by `Frontend/vercel.json` (or set it to a separate API origin if deploying without rewrites).

---

## Local Setup & Testing

### Prerequisites
- Node.js 22+ (or 18+) and npm
- MongoDB (local instance or MongoDB Atlas URI)

### 1. Start the Backend

```bash
cd Backend
npm install
npm run dev
```

*(For production start: `npm start`)*

### 2. Run Backend Integration Tests

Requires a local MongoDB instance (or set `TEST_MONGO_URI`):

```bash
cd Backend
npm test
```

### 3. Start & Build the Frontend

```bash
cd Frontend
npm install
npm run dev
```

To build for production:

```bash
cd Frontend
npm run build
```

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

### Scaling Notes
- **Non-Blocking Password Hashing:** Replacing synchronous main-thread `bcryptjs` with Node's async `crypto.scrypt` (offloaded to libuv C++ worker threads) increased concurrent login throughput from `6.25 req/s` (`p50: 2,811 ms`) to **`37.25 req/s`** (`p50: 648 ms`) while preserving backward compatibility for existing `bcryptjs` accounts.
- **Redirect Caching:** `GET /:id` updates MongoDB directly (`findOneAndUpdate` with `$inc: { clicks: 1 }`), sustaining `~1,150 req/s` locally. Adding a Redis cache layer in front of `GET /:id` and batching click increments is the next step for higher redirect scale.
