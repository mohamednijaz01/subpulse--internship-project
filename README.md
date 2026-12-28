# SubPulse — Subscription & Renewal Ledger (Module 03)

SubPulse is a full-stack **Subscription & Renewal Tracker** tailored for freelancers, students, and small businesses in India, tracking recurring software, hosting, design, and AI costs in **INR (₹)**.

Module 03 upgrades the backend from in-memory storage to **PostgreSQL (`pg`)** with parameterized SQL queries, transactional starter seeding, UUID primary keys, strict per-user ownership enforcement, and live database health checks — running on a **$0 free-tier architecture** (**Vercel** frontend + **Render** backend + hosted PostgreSQL on **Supabase / Neon / Render Postgres**).

- **Live Frontend:** https://subpulse-ten.vercel.app
- **API Reference:** [API.md](./API.md)
- **Database Schema:** [server/db/schema.sql](./server/db/schema.sql)

## Design Direction — Swiss Editorial Financial Ledger

- **Palette:** Warm archival paper (`#F5F3EE`), crisp surface cards (`#FFFFFF` / `#FAF9F6`), deep obsidian ink (`#141413`), muted stone secondary text (`#66635B`), and `1px` hairline borders (`#D8D4CC`).
- **Semantic Accents:** Forest Emerald (`#1B6B4F`) for active states, Signal Vermilion (`#D94E3B`) for renewals due within 7 days and delete actions, and Amber Ochre (`#B87D14`) for paused entries.
- **Typography:** `Instrument Serif` for editorial display headings, `Inter` for UI copy, and `JetBrains Mono` (`tabular-nums`) for all INR prices, billing dates, and KPI metrics.

## Tech Stack

- **Frontend (`/`):** React 19, TypeScript, Vite, Tailwind CSS v4 (`@tailwindcss/vite`), React Router, Lucide React
- **Backend (`server/`):** Node.js, Express 5, TypeScript, PostgreSQL (`pg`), Zod, `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv`, `tsx`

## Database ER Diagram

```mermaid
erDiagram
  USERS ||--o{ SUBSCRIPTIONS : owns

  USERS {
    uuid id PK
    varchar_80 name
    varchar_120 email UK
    text password_hash
    timestamptz created_at
  }

  SUBSCRIPTIONS {
    uuid id PK
    uuid user_id FK
    varchar_80 name
    varchar_200 description
    numeric_10_2 cost
    varchar_16 billing_cycle
    varchar_32 category
    varchar_16 status
    date next_renewal_date
    timestamptz created_at
    timestamptz updated_at
  }
```

- `subscriptions.user_id` references `users(id)` with `ON DELETE CASCADE`.
- `idx_subscriptions_user_id` indexes per-user ledger queries.
- `cost` is stored as `NUMERIC(10, 2)` with `CHECK (cost >= 0)` and returned as a JSON number by `server/src/db/repository.ts`.
- `next_renewal_date` is queried via `TO_CHAR(next_renewal_date, 'YYYY-MM-DD')` to avoid timezone drift between UTC servers and IST clients.

## Monorepo Structure

```text
.
├── .env.example                 # Frontend env template (VITE_API_URL)
├── API.md                       # REST API endpoint reference
├── src/                         # Frontend (Vercel deploy root)
│   ├── lib/api.ts               # Fetch wrapper w/ Bearer token & error parser
│   ├── types/subscription.ts    # Shared domain & auth interfaces
│   ├── utils/format.ts          # INR formatting, monthly equiv & date math
│   ├── context/
│   │   ├── AuthContext.tsx      # Session state, login, register, /me verify
│   │   └── SubscriptionContext.tsx # Live CRUD API calls & loading/error state
│   ├── components/
│   │   ├── Navbar.tsx           # Hairline nav, user initials, Sign Out
│   │   ├── ProtectedRoute.tsx   # Auth guard redirecting unauthenticated users
│   │   ├── StatCard.tsx         # KPI ledger metric block
│   │   ├── SubscriptionCard.tsx # Grid/compact card with urgency indicators
│   │   └── SubscriptionForm.tsx # Validated form wired to POST /api/subscriptions
│   ├── pages/
│   │   ├── Dashboard.tsx        # Protected / — burn headline, KPIs, filters, grid
│   │   ├── AddSubscription.tsx  # Protected /add — split form + live preview
│   │   └── Login.tsx            # /login — Sign In & Create Account flow
│   ├── App.tsx                  # AuthProvider, SubscriptionProvider, routes
│   └── index.css                # Tailwind v4 @import + @theme design tokens
└── server/                      # Backend (Render deploy root)
    ├── .env.example             # Backend env template (includes DATABASE_URL)
    ├── db/
    │   └── schema.sql           # PostgreSQL tables, constraints, index & seed note
    ├── package.json             # dev, build, start scripts
    ├── tsconfig.json            # NodeNext ESM TypeScript config
    └── src/
        ├── config/env.ts        # Env loader (DATABASE_URL, SSL, JWT, CORS)
        ├── db/
        │   ├── pool.ts          # Shared pg Pool + verifyDbConnection()
        │   └── repository.ts    # Parameterized SQL queries & row mappers
        ├── types/index.ts       # Backend domain & AuthenticatedRequest types
        ├── schemas/             # Zod auth & subscription schemas
        ├── middleware/          # validate, requireAuth, errorHandler (PG errors)
        ├── routes/              # authRoutes & subscriptionRoutes
        └── index.ts             # Express app bootstrap, /api/health, shutdown
```

## Environment Variables

### Frontend (root `.env`)
```env
VITE_API_URL=http://localhost:4000
```

### Backend (`server/.env`)
```env
PORT=4000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/subpulse
JWT_SECRET=replace-with-a-strong-random-secret-at-least-32-chars
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173,https://subpulse-ten.vercel.app
SEED_NEW_USERS=true
```

> SSL is enabled automatically (`{ rejectUnauthorized: false }`) when `NODE_ENV=production` or when `DATABASE_URL` points to a hosted provider (`supabase`, `neon.tech`, `render.com`, or `sslmode=require`). Override with `DB_SSL=true|false` if needed.

## Local Setup

1. **Apply the PostgreSQL schema**
   ```bash
   psql "$DATABASE_URL" -f server/db/schema.sql
   ```
2. **Start the Backend API (`http://localhost:4000`)**
   ```bash
   cd server
   Copy-Item .env.example .env   # Linux/macOS: cp .env.example .env
   npm install
   npm run dev
   ```
3. **Start the Frontend App (`http://localhost:5173`)**
   ```bash
   Copy-Item .env.example .env   # Linux/macOS: cp .env.example .env
   npm install
   npm run dev
   ```

**Production Builds**
```bash
# Frontend
npm run build

# Backend
cd server && npm run build && npm start
```

## Deployment ($0 Free Tier)

### Database → Supabase / Neon / Render Postgres
1. Create a free PostgreSQL database and copy its pooled/direct connection string.
2. Execute `server/db/schema.sql` in the provider's SQL Editor (or via `psql "$DATABASE_URL" -f server/db/schema.sql`).

### Backend → Render
- **Root Directory:** `server`
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start`
- **Environment Variables:**
  - `NODE_ENV=production`
  - `DATABASE_URL` → your hosted PostgreSQL connection string
  - `JWT_SECRET` → strong random secret (required in production)
  - `JWT_EXPIRES_IN=7d`
  - `CORS_ORIGIN=https://subpulse-ten.vercel.app`
  - `SEED_NEW_USERS=true`

### Frontend → Vercel
- **Root Directory:** `.` (project root)
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:** `VITE_API_URL` → your deployed Render API URL (no trailing slash)

## Module 03 Verification Steps

1. **Health & DB probe:** `GET <API_URL>/api/health` returns `200` with `"module": "03"` and `"db": "connected"` (or `503` with `"db": "disconnected"` if unreachable).
2. **Register & seed transaction:** Sign up via the UI or `POST /api/auth/register`. Verify a row exists in `users` and 6 starter rows exist in `subscriptions` with matching `user_id`.
3. **Persistence across restarts:** Restart the backend server, refresh `https://subpulse-ten.vercel.app`, and confirm the session (`GET /api/auth/me`) and all created/paused/deleted entries remain persisted.
4. **Ownership isolation:** Register a second user and confirm User B receives `404` when requesting, updating, or deleting User A's subscription UUID.

## Module 04: End-to-End Testing & CI

Automated end-to-end release checks run with **Playwright (Chromium)** against a real **PostgreSQL 17** database via GitHub Actions ([`.github/workflows/e2e.yml`](./.github/workflows/e2e.yml)).

- **Release Report:** [CI_REPORT.md](./CI_REPORT.md)
- **Test Seed Script:** `server/db/seed-test.ts` (idempotent; refuses to run when `NODE_ENV=production` unless `ALLOW_TEST_SEED=true`)
- **E2E Spec:** `e2e/subpulse-crud.spec.ts` — verifies login (`e2e@subpulse.test`), seeded ledger entries, create + reload persistence, pause/resume + reload persistence, and delete + reload persistence.

### Run E2E Checks Locally

```bash
# 1. Apply schema & seed test account against a local test PostgreSQL database
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f server/db/schema.sql
DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5432/subpulse_test" DB_SSL=false npm --prefix server run db:seed:test

# 2. Install Playwright Chromium (first time only)
npx playwright install chromium

# 3. Start backend (port 4000) and frontend preview (port 4173) in separate terminals
#    Terminal A:
DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5432/subpulse_test" DB_SSL=false JWT_SECRET=local-test-secret CORS_ORIGIN=http://127.0.0.1:4173 npm --prefix server run start
#    Terminal B:
VITE_API_URL=http://127.0.0.1:4000 npm run build && npx vite preview --host 127.0.0.1 --port 4173 --strictPort

# 4. Run Playwright suite
npm run test:e2e
```

## Roadmap

- **Module 01:** Frontend UI, design system, client-side routing & validation *(done)*
- **Module 02:** Express REST API, Zod validation, JWT auth & protected routes *(done)*
- **Module 03:** PostgreSQL schema, parameterized SQL repository & full-stack persistence *(done)*
- **Module 04:** Seeded test DB script, Playwright E2E suite & GitHub Actions CI *(done)*
