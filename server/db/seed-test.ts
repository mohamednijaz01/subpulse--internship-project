import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

// Load server/.env if present without overriding shell environment variables (e.g., CI)
const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '../.env') })

const nodeEnv = process.env.NODE_ENV ?? 'development'
if (nodeEnv === 'production' && process.env.ALLOW_TEST_SEED !== 'true') {
  console.error(
    '[seed-test] Refusing to run in NODE_ENV=production. Set ALLOW_TEST_SEED=true only if you explicitly intend to seed a non-live database.',
  )
  process.exit(1)
}

const TEST_USER = {
  name: 'E2E Tester',
  email: (process.env.E2E_TEST_EMAIL || 'e2e@subpulse.test').trim().toLowerCase(),
  password: process.env.E2E_TEST_PASSWORD || 'TestPass123!',
}

function daysFromToday(offsetDays: number): string {
  const date = new Date()
  date.setUTCHours(0, 0, 0, 0)
  date.setUTCDate(date.getUTCDate() + offsetDays)
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  const day = String(date.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const SEED_SUBSCRIPTIONS = [
  {
    id: '00000000-0000-4000-8000-00000000e201',
    name: 'Vercel Pro (E2E Seed)',
    description: 'Seeded active hosting subscription for automated checks',
    cost: 1680.0,
    billingCycle: 'monthly',
    category: 'Hosting & Cloud',
    status: 'active',
    nextRenewalDate: daysFromToday(3),
  },
  {
    id: '00000000-0000-4000-8000-00000000e202',
    name: 'Notion Plus (E2E Seed)',
    description: 'Seeded paused productivity tool for automated checks',
    cost: 820.0,
    billingCycle: 'monthly',
    category: 'Productivity',
    status: 'paused',
    nextRenewalDate: daysFromToday(18),
  },
] as const

async function main() {
  const { closeDbPool, pool } = await import('../src/db/pool.js')

  if (!process.env.DATABASE_URL?.trim()) {
    console.error('[seed-test] DATABASE_URL is required to run db:seed:test.')
    process.exit(1)
  }

  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    const passwordHash = await bcrypt.hash(TEST_USER.password, 10)
    const userResult = await client.query<{ id: string }>(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       ON CONFLICT (email) DO UPDATE
         SET name = EXCLUDED.name,
             password_hash = EXCLUDED.password_hash
       RETURNING id`,
      [TEST_USER.name, TEST_USER.email, passwordHash],
    )
    const userId = userResult.rows[0].id

    for (const sub of SEED_SUBSCRIPTIONS) {
      await client.query(
        `INSERT INTO subscriptions (
           id,
           user_id,
           name,
           description,
           cost,
           billing_cycle,
           category,
           status,
           next_renewal_date
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::date)
         ON CONFLICT (id) DO NOTHING`,
        [
          sub.id,
          userId,
          sub.name,
          sub.description,
          sub.cost,
          sub.billingCycle,
          sub.category,
          sub.status,
          sub.nextRenewalDate,
        ],
      )
    }

    await client.query('COMMIT')
    console.log(
      `[seed-test] Ready: user=${TEST_USER.email} (id=${userId}) with ${SEED_SUBSCRIPTIONS.length} idempotent seed subscriptions.`,
    )
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
    await closeDbPool()
  }
}

main().catch((err) => {
  console.error('[seed-test] Failed:', err)
  process.exit(1)
})
