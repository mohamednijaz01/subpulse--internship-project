# SubPulse — Subscription & Renewal Ledger (Module 01)

SubPulse is a Subscription & Renewal Tracker designed for freelancers, students, and small businesses in India, tracking recurring software, hosting, design, and AI costs in **INR (₹)**.

Module 01 delivers the decoupled frontend architecture, state management, client-side routing, and form validation ready for REST API, authentication, and database integration in Modules 02 and 03.

## Design Direction — Swiss Editorial Financial Ledger

- **Palette:** Warm archival paper (`#F5F3EE`), crisp surface cards (`#FFFFFF` / `#FAF9F6`), deep obsidian ink (`#141413`), muted stone secondary text (`#66635B`), and `1px` hairline borders (`#D8D4CC`).
- **Semantic Accents:** Forest Emerald (`#1B6B4F`) for active states, Signal Vermilion (`#D94E3B`) for renewals due within 7 days and delete actions, and Amber Ochre (`#B87D14`) for paused entries.
- **Typography:** `Instrument Serif` for editorial display headings, `Inter` for UI copy, and `JetBrains Mono` (`tabular-nums`) for all INR prices, billing dates, and KPI metrics.
- **Form Language:** Flat surfaces, minimal radius (`rounded-sm`), hairline dividers, underline navigation tabs, and high whitespace.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite**
- **Tailwind CSS v4** via `@tailwindcss/vite` (CSS-first `@theme` tokens in `src/index.css`)
- **React Router (`react-router-dom`)**
- **Lucide React (`lucide-react`)**

## Folder Structure

```text
src/
├── types/
│   └── subscription.ts          # Strict TS interfaces & union types
├── data/
│   └── mockSubscriptions.ts     # 6 realistic INR sample subscriptions
├── utils/
│   └── format.ts                # INR formatting, monthly equiv & date math
├── context/
│   └── SubscriptionContext.tsx  # Shared state (add, pause/resume, delete)
├── components/
│   ├── Navbar.tsx               # Top hairline nav + responsive mobile drawer
│   ├── StatCard.tsx             # KPI ledger metric block
│   ├── SubscriptionCard.tsx     # Grid/compact card with urgency indicators
│   └── SubscriptionForm.tsx     # Validated entry form + confirmation banner
├── pages/
│   ├── Dashboard.tsx            # Route / — burn headline, KPIs, filters, grid
│   ├── AddSubscription.tsx      # Route /add — split form + live card preview
│   └── Login.tsx                # Route /login — auth shell for Module 02
├── App.tsx                      # Router & SubscriptionProvider wiring
├── index.css                    # Tailwind v4 @import + @theme design tokens
└── main.tsx                     # Application entry point
```

## Local Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type-check and build for production
npm run build

# Preview production build
npm run preview
```

## Roadmap

- **Module 02:** Connect `/login` and auth context to backend REST auth + protected routes.
- **Module 03:** Replace in-memory `SubscriptionContext` mutations with live database CRUD APIs.
