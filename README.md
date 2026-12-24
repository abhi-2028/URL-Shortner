# URL Shortener

A full-stack URL shortener built with a layered **Express 5 + MongoDB** REST API and a modular **React 19 + Vite** client. Supports anonymous link shortening, `httpOnly` cookie JWT authentication, custom slugs, and a protected dashboard with click tracking.

- **Live App (Vercel):** https://url-sml.vercel.app
- **API Base (Render):** https://url-shortner-backend-zaeh.onrender.com
- **Health Check:** https://url-shortner-backend-zaeh.onrender.com/health

---

## Features

- **Public Shortening:** Generate 7-character `nanoid` short links on `/` without signing in.
- **Custom Slugs:** Authenticated users can define custom aliases (`2–40` alphanumeric, `-`, or `_` characters) with reserved-route protection (`auth`, `dashboard`, `api`, `health`).
- **Cookie-Based Auth:** Sign up, sign in, and log out via `httpOnly` JWT cookies (`1h` expiry, `bcryptjs` password hashing).
- **Protected Dashboard (`/dashboard`):** Route guard (`beforeLoad`) validates `/api/auth/me` via TanStack Query cache before rendering, displays user links with click counts (`30s` polling), and auto-refreshes via cache invalidation when creating new URLs.
- **Short Domain Rewrites:** `Frontend/vercel.json` proxies `/:id` requests from `https://url-sml.vercel.app/<slug>` to the Render backend so shared links use the shorter Vercel domain.
- **Production Hardening:** `helmet` security headers, `10kb` JSON/URL-encoded body caps, IP rate limiting (`express-rate-limit`), server-side `http:`/`https:` URL validation, MongoDB indexing (`short` unique, `user` indexed), `trust proxy`, and graceful `SIGTERM`/`SIGINT` shutdown.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 6, Tailwind CSS v4, TanStack Router, TanStack Query, Redux Toolkit, Axios |
| **Backend** | Node.js (ESM), Express 5, Mongoose 9, MongoDB, `jsonwebtoken`, `bcryptjs`, `nanoid`, `helmet`, `express-rate-limit` |
| **Deployment** | Vercel (Frontend + short-link rewrites), Render (Backend), MongoDB Atlas (Database) |

---

## Architecture & Project Structure

```text
URL-Shortner/
├── Backend/
│   ├── app.js                         # Express setup, middleware, routes, graceful shutdown
│   └── src/
│       ├── config/
│       │   ├── config.js              # Environment-aware httpOnly cookie options
│       │   └── db.config.js           # Mongoose connection setup
│       ├── controller/                # Request/response handlers (auth, shortUrl)
│       ├── dao/                       # MongoDB data-access queries
│       ├── middleware/                # authMiddleware (JWT) & rateLimiter
│       ├── models/                    # Mongoose schemas (User, ShortUrl)
│       ├── routes/                    # /api/auth, /api/create, /api/urls
│       ├── services/                  # Business logic & slug conflict checks
│       └── utils/                     # attachUser, password adapter, JWT, errorHandler, wrapAsync
└── Frontend/
    ├── index.html
    ├── vercel.json                    # SPA fallback & /:id proxy rewrites to Render
    ├── vite.config.js
    └── src/
        ├── main.jsx                   # Redux Provider, QueryClientProvider, RouterProvider
        ├── RootLayout.jsx             # Navbar, Outlet, footer, session hydration
        ├── api/                       # shortUrl.api.js, user.api.js
        ├── components/                # Navbar, UrlForm, ShortUrlResult, UserUrl, LoginForm, RegisterForm
        ├── pages/                     # HomePage, AuthPage, DashboardPage
        ├── routing/                   # TanStack Router route tree & checkAuth guard
        ├── store/                     # Redux Toolkit store & authSlice
        └── utils/                     # axiosInstance (withCredentials + error interceptor), checkAuth
```

---

## API Reference

| Method | Endpoint | Auth | Rate Limit | Description |
|---|---|---|---|---|
| `GET` | `/health` | Public | — | Health check (`{ "status": "ok" }`) |
| `POST` | `/api/create` | Optional | `30 req / 15m` | Create short URL (`{ url, slug? }`) |
| `GET` | `/:id` | Public | — | Increment click count and redirect (`302`) |
| `POST` | `/api/auth/register` | Public | `15 req / 15m` | Register user and set `accessToken` cookie |
| `POST` | `/api/auth/login` | Public | `15 req / 15m` | Authenticate user and set `accessToken` cookie |
| `POST` | `/api/auth/logout` | Public | — | Clear `accessToken` cookie |
| `GET` | `/api/auth/me` | Required | — | Return current authenticated user |
| `GET` | `/api/urls` | Required | — | List URLs and click counts for logged-in user |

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

- In production, set `NODE_ENV=production` (enables `secure: true` and `sameSite: "none"` cookies), `APP_URL=https://url-sml.vercel.app`, and `FRONTEND_URL=https://url-sml.vercel.app`.

### Frontend (`Frontend/.env`)

```env
VITE_API_URL=http://localhost:3000
```

- In production on Vercel, set `VITE_API_URL=https://url-shortner-backend-zaeh.onrender.com`.

---

## Local Setup

### Prerequisites
- Node.js 18+ and npm
- MongoDB (local instance or MongoDB Atlas URI)

### 1. Start the Backend

```bash
cd Backend
npm install
npm run dev
```

*(For production start: `npm start`)*

### 2. Start the Frontend

```bash
cd Frontend
npm install
npm run dev
```

Open the local Vite URL (`http://localhost:5173`).

---

## Performance & Load-Test Benchmarks

Measured locally using `autocannon` against an isolated Node.js + local MongoDB test instance (`NODE_ENV=test` to bypass IP rate limits; `PORT=3001`):

| Endpoint | Workload | Concurrency | Avg Throughput | p50 Latency | p99 Latency | Errors |
|---|---|---:|---:|---:|---:|---:|
| `GET /health` | Baseline (`5s`) | 50 | `2,193 req/s` | `18 ms` | `73 ms` | `0` |
| `GET /:id` | Redirect load (`5s`) | 25 | `1,028.41 req/s` | `23 ms` | `39 ms` | `0` |
| `GET /:id` | Redirect stress (`8s`) | 150 | `1,156.38 req/s` | `125 ms` | `200 ms` | `0` |
| `POST /api/create` | Write load (`5s`) | 25 | `1,000.2 req/s` | `23 ms` | `37 ms` | `0` |
| `POST /api/create` | Write stress (`8s`) | 100 | `1,090.13 req/s` | `90 ms` | `131 ms` | `0` |
| `POST /api/auth/login` | Auth stress (`8s`) | 25 | `6.25 req/s` | `2,811 ms` | `5,089 ms` | `0` |

### Key Bottlenecks & Scaling Notes
- **Password Hashing CPU Bound:** `bcryptjs` executes synchronously on Node's main JS thread (`~6.25 req/s` under 25 concurrent logins). Protected in production by `authLimiter`, and isolated in `Backend/src/utils/password.js` for drop-in replacement with native `crypto.scrypt` or `argon2`.
- **Synchronous Redirect Click Writes:** Every `GET /:id` updates MongoDB directly (`findOneAndUpdate` with `$inc: { clicks: 1 }`), plateauing around `~1,150 req/s` locally. Adding a Redis cache layer in front of `GET /:id` and batching click writes would scale redirect throughput further.
