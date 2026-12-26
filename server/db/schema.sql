-- =============================================================================
-- SubPulse — PostgreSQL Schema (Module 03)
-- Compatible with PostgreSQL 13+, Supabase, Neon, and Render Postgres
-- =============================================================================
-- Run this once against your target database:
--   psql "$DATABASE_URL" -f server/db/schema.sql
--
-- Note: gen_random_uuid() is built into PostgreSQL 13+.
-- On PostgreSQL < 13, uncomment the line below:
-- CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(80) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Subscriptions table (strictly scoped to owning user via user_id FK)
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(80) NOT NULL,
  description VARCHAR(200),
  cost NUMERIC(10, 2) NOT NULL CHECK (cost >= 0),
  billing_cycle VARCHAR(16) NOT NULL CHECK (billing_cycle IN ('monthly', 'yearly')),
  category VARCHAR(32) NOT NULL CHECK (
    category IN ('AI Tools', 'Hosting & Cloud', 'Design', 'Productivity', 'Other')
  ),
  status VARCHAR(16) NOT NULL DEFAULT 'active' CHECK (
    status IN ('active', 'paused', 'cancelled')
  ),
  next_renewal_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Lookup index for per-user ledger queries
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id
  ON subscriptions (user_id);

-- =============================================================================
-- Optional Idempotent Seed Note (Safe — never overwrites real user data)
-- =============================================================================
-- By default, when SEED_NEW_USERS=true, registering a new account via
-- POST /api/auth/register automatically inserts 6 starter INR subscriptions
-- inside the same database transaction.
--
-- If you prefer manual SQL seeding for a local test account, replace
-- <DEMO_USER_UUID> and <BCRYPT_PASSWORD_HASH> below and run safely with
-- ON CONFLICT DO NOTHING:
--
-- INSERT INTO users (id, name, email, password_hash)
-- VALUES (
--   '<DEMO_USER_UUID>',
--   'Demo Freelancer',
--   'demo@subpulse.local',
--   '<BCRYPT_PASSWORD_HASH>'
-- )
-- ON CONFLICT (email) DO NOTHING;
--
-- INSERT INTO subscriptions (
--   id, user_id, name, description, cost, billing_cycle, category, status, next_renewal_date
-- )
-- VALUES
--   (
--     '00000000-0000-4000-8000-000000000001',
--     '<DEMO_USER_UUID>',
--     'Vercel Pro',
--     'Client staging previews & production edge hosting',
--     1680.00,
--     'monthly',
--     'Hosting & Cloud',
--     'active',
--     CURRENT_DATE + 3
--   )
-- ON CONFLICT (id) DO NOTHING;
