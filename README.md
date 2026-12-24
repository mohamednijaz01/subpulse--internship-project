# SubPulse — Subscription & Renewal Ledger (Module 02)

SubPulse is a full-stack **Subscription & Renewal Tracker** tailored for freelancers, students, and small businesses in India, tracking recurring software, hosting, design, and AI costs in **INR (₹)**.

Module 02 adds an **Express + TypeScript REST API** inside `server/` with **Zod validation**, **bcrypt password hashing**, **JWT Bearer authentication**, **protected routes**, and full live frontend integration — backed by an in-memory repository layer ready to swap for a real database in Module 03.

See **[API.md](./API.md)** for the full endpoint reference and JSON schemas.

## Design Direction — Swiss Editorial Financial Ledger

- **Palette:** Warm archival paper (`#F5F3EE`), crisp surface cards (`#FFFFFF` / `#FAF9F6`), deep obsidian ink (`#141413`), muted stone secondary text (`#66635B`), and `1px` hairline borders (`#D8D4CC`).
- **Semantic Accents:** Forest Emerald (`#1B6B4F`) for active states, Signal Vermilion (`#D94E3B`) for renewals due within 7 days and delete actions, and Amber Ochre (`#B87D14`) for paused entries.
- **Typography:** `Instrument Serif` for editorial display headings, `Inter` for UI copy, and `JetBrains Mono` (`tabular-nums`) for all INR prices, billing dates, and KPI metrics.

## Tech Stack

- **Frontend (`/`):** React 19, TypeScript, Vite, Tailwind CSS v4 (`@tailwindcss/vite`), React Router, Lucide React
- **Backend (`server/`):** Node.js, Express 5, TypeScript, Zod, `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv`, `tsx`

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
    ├── .env.example             # Backend env template
    ├── package.json             # dev, build, start scripts
    ├── tsconfig.json            # NodeNext ESM TypeScript config
    └── src/
        ├── config/env.ts        # Environment loader & defaults
        ├── types/index.ts       # Backend domain & AuthenticatedRequest types
        ├── store/memoryStore.ts # In-memory repository (Module 03 DB seam)
        ├── schemas/             # Zod auth & subscription schemas
        ├── middleware/          # validate, requireAuth, errorHandler
        ├── routes/              # authRoutes & subscriptionRoutes
        └── index.ts             # Express app bootstrap & /api/health
```

## Environment Variables

### Frontend (root `.env`)
Copy `.env.example` to `.env`:
```env
VITE_API_URL=http://localhost:4000
```

### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env`:
```env
PORT=4000
JWT_SECRET=replace-with-a-strong-random-secret-at-least-32-chars
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
SEED_NEW_USERS=true
```

## Local Setup

Open two terminals from the project root:

**1. Start the Backend API (`http://localhost:4000`)**
```bash
cd server
cp .env.example .env   # On PowerShell: Copy-Item .env.example .env
npm install
npm run dev
```

**2. Start the Frontend App (`http://localhost:5173`)**
```bash
cp .env.example .env   # On PowerShell: Copy-Item .env.example .env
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

> **Note:** Module 02 uses an in-memory store inside `server/src/store/memoryStore.ts`. Restarting the backend resets all registered users and subscriptions. Newly registered users automatically receive 6 starter INR subscriptions when `SEED_NEW_USERS=true`.

## Deployment

### Frontend → Vercel
- **Root Directory:** `.` (project root)
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:** `VITE_API_URL` → your deployed Render API URL (no trailing slash)

### Backend → Render
- **Root Directory:** `server`
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start`
- **Environment Variables:**
  - `JWT_SECRET` (strong random secret — required in production)
  - `JWT_EXPIRES_IN` (e.g. `7d`)
  - `CORS_ORIGIN` (comma-separated allowed origins, e.g. `https://your-app.vercel.app`)
  - `SEED_NEW_USERS` (`true` or `false`)
  - `NODE_ENV` (`production`)

## Roadmap

- **Module 01:** Frontend UI, design system, client-side routing & validation *(done)*
- **Module 02:** Express REST API, Zod validation, JWT auth & protected routes *(done)*
- **Module 03:** Swap `server/src/store/memoryStore.ts` with a persistent database (PostgreSQL / MongoDB / Supabase)
