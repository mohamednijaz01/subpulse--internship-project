import type { PoolClient } from 'pg'
import type {
  BillingCycle,
  CreateSubscriptionInput,
  PublicUser,
  Subscription,
  SubscriptionCategory,
  SubscriptionStatus,
  UpdateSubscriptionInput,
  User,
} from '../types/index.js'
import { pool } from './pool.js'

interface UserRow {
  id: string
  name: string
  email: string
  password_hash: string
  created_at: Date | string
}

interface SubscriptionRow {
  id: string
  user_id: string
  name: string
  description: string | null
  cost: string | number
  billing_cycle: BillingCycle
  category: SubscriptionCategory
  status: SubscriptionStatus
  next_renewal_date: string
  created_at: Date | string
  updated_at: Date | string
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value)
}

function toIsoTimestamp(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString()
}

function mapUserRow(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    createdAt: toIsoTimestamp(row.created_at),
  }
}

function mapSubscriptionRow(row: SubscriptionRow): Subscription {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    ...(row.description ? { description: row.description } : {}),
    // PostgreSQL NUMERIC(10,2) is returned as string by node-postgres
    cost: Number(row.cost),
    billingCycle: row.billing_cycle,
    category: row.category,
    status: row.status,
    nextRenewalDate: row.next_renewal_date,
    createdAt: toIsoTimestamp(row.created_at),
    updatedAt: toIsoTimestamp(row.updated_at),
  }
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

function buildStarterSubscriptions(): CreateSubscriptionInput[] {
  return [
    {
      name: 'Vercel Pro',
      cost: 1680,
      billingCycle: 'monthly',
      category: 'Hosting & Cloud',
      nextRenewalDate: daysFromToday(3),
      status: 'active',
      description: 'Client staging previews & production edge hosting',
    },
    {
      name: 'ChatGPT Plus',
      cost: 1999,
      billingCycle: 'monthly',
      category: 'AI Tools',
      nextRenewalDate: daysFromToday(12),
      status: 'active',
      description: 'Research, spec drafting & code review',
    },
    {
      name: 'GoDaddy Domain (.in)',
      cost: 999,
      billingCycle: 'yearly',
      category: 'Hosting & Cloud',
      nextRenewalDate: daysFromToday(6),
      status: 'active',
      description: 'Primary studio portfolio domain renewal',
    },
    {
      name: 'Canva Pro',
      cost: 500,
      billingCycle: 'monthly',
      category: 'Design',
      nextRenewalDate: daysFromToday(21),
      status: 'paused',
      description: 'Paused until next social pitch deck cycle',
    },
    {
      name: 'Notion Plus',
      cost: 820,
      billingCycle: 'monthly',
      category: 'Productivity',
      nextRenewalDate: daysFromToday(18),
      status: 'active',
      description: 'Client portal, invoices & project roadmap',
    },
    {
      name: 'GitHub Copilot',
      cost: 8400,
      billingCycle: 'yearly',
      category: 'AI Tools',
      nextRenewalDate: daysFromToday(44),
      status: 'active',
      description: 'Individual annual developer license',
    },
  ]
}

const SUBSCRIPTION_COLUMNS = `
  id,
  user_id,
  name,
  description,
  cost,
  billing_cycle,
  category,
  status,
  TO_CHAR(next_renewal_date, 'YYYY-MM-DD') AS next_renewal_date,
  created_at,
  updated_at
`

export function toPublicUser(user: User): PublicUser {
  const { passwordHash: _ignored, ...publicUser } = user
  return publicUser
}

export async function findUserByEmail(email: string): Promise<User | undefined> {
  const normalized = email.trim().toLowerCase()
  const result = await pool.query<UserRow>(
    `SELECT id, name, email, password_hash, created_at
     FROM users
     WHERE email = $1
     LIMIT 1`,
    [normalized],
  )
  return result.rows[0] ? mapUserRow(result.rows[0]) : undefined
}

export async function findUserById(id: string): Promise<User | undefined> {
  if (!isUuid(id)) return undefined
  const result = await pool.query<UserRow>(
    `SELECT id, name, email, password_hash, created_at
     FROM users
     WHERE id = $1
     LIMIT 1`,
    [id],
  )
  return result.rows[0] ? mapUserRow(result.rows[0]) : undefined
}

async function insertSubscriptionWithClient(
  client: PoolClient,
  userId: string,
  input: CreateSubscriptionInput,
): Promise<Subscription> {
  const result = await client.query<SubscriptionRow>(
    `INSERT INTO subscriptions (
       user_id,
       name,
       description,
       cost,
       billing_cycle,
       category,
       status,
       next_renewal_date
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8::date)
     RETURNING ${SUBSCRIPTION_COLUMNS}`,
    [
      userId,
      input.name.trim(),
      input.description?.trim() || null,
      Math.round(input.cost * 100) / 100,
      input.billingCycle,
      input.category,
      input.status,
      input.nextRenewalDate,
    ],
  )
  return mapSubscriptionRow(result.rows[0])
}

export async function createUser(input: {
  name: string
  email: string
  passwordHash: string
  seedSubscriptions?: boolean
}): Promise<User> {
  const normalizedEmail = input.email.trim().toLowerCase()
  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    const userResult = await client.query<UserRow>(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, password_hash, created_at`,
      [input.name.trim(), normalizedEmail, input.passwordHash],
    )
    const user = mapUserRow(userResult.rows[0])

    if (input.seedSubscriptions) {
      for (const entry of buildStarterSubscriptions()) {
        await insertSubscriptionWithClient(client, user.id, entry)
      }
    }

    await client.query('COMMIT')
    return user
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

export async function getSubscriptionsByUser(
  userId: string,
): Promise<Subscription[]> {
  if (!isUuid(userId)) return []
  const result = await pool.query<SubscriptionRow>(
    `SELECT ${SUBSCRIPTION_COLUMNS}
     FROM subscriptions
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId],
  )
  return result.rows.map(mapSubscriptionRow)
}

export async function getSubscriptionById(
  id: string,
  userId: string,
): Promise<Subscription | undefined> {
  if (!isUuid(id) || !isUuid(userId)) return undefined
  const result = await pool.query<SubscriptionRow>(
    `SELECT ${SUBSCRIPTION_COLUMNS}
     FROM subscriptions
     WHERE id = $1 AND user_id = $2
     LIMIT 1`,
    [id, userId],
  )
  return result.rows[0] ? mapSubscriptionRow(result.rows[0]) : undefined
}

export async function createSubscription(
  userId: string,
  input: CreateSubscriptionInput,
): Promise<Subscription> {
  const result = await pool.query<SubscriptionRow>(
    `INSERT INTO subscriptions (
       user_id,
       name,
       description,
       cost,
       billing_cycle,
       category,
       status,
       next_renewal_date
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8::date)
     RETURNING ${SUBSCRIPTION_COLUMNS}`,
    [
      userId,
      input.name.trim(),
      input.description?.trim() || null,
      Math.round(input.cost * 100) / 100,
      input.billingCycle,
      input.category,
      input.status,
      input.nextRenewalDate,
    ],
  )
  return mapSubscriptionRow(result.rows[0])
}

export async function updateSubscription(
  id: string,
  userId: string,
  patch: UpdateSubscriptionInput,
): Promise<Subscription | undefined> {
  if (!isUuid(id) || !isUuid(userId)) return undefined

  const setClauses: string[] = []
  const values: unknown[] = [id, userId]
  let paramIndex = 3

  if (patch.name !== undefined) {
    setClauses.push(`name = $${paramIndex++}`)
    values.push(patch.name.trim())
  }
  if (patch.description !== undefined) {
    setClauses.push(`description = $${paramIndex++}`)
    values.push(patch.description.trim() || null)
  }
  if (patch.cost !== undefined) {
    setClauses.push(`cost = $${paramIndex++}`)
    values.push(Math.round(patch.cost * 100) / 100)
  }
  if (patch.billingCycle !== undefined) {
    setClauses.push(`billing_cycle = $${paramIndex++}`)
    values.push(patch.billingCycle)
  }
  if (patch.category !== undefined) {
    setClauses.push(`category = $${paramIndex++}`)
    values.push(patch.category)
  }
  if (patch.status !== undefined) {
    setClauses.push(`status = $${paramIndex++}`)
    values.push(patch.status)
  }
  if (patch.nextRenewalDate !== undefined) {
    setClauses.push(`next_renewal_date = $${paramIndex++}::date`)
    values.push(patch.nextRenewalDate)
  }

  if (setClauses.length === 0) {
    return getSubscriptionById(id, userId)
  }

  setClauses.push('updated_at = NOW()')

  const result = await pool.query<SubscriptionRow>(
    `UPDATE subscriptions
     SET ${setClauses.join(', ')}
     WHERE id = $1 AND user_id = $2
     RETURNING ${SUBSCRIPTION_COLUMNS}`,
    values,
  )

  return result.rows[0] ? mapSubscriptionRow(result.rows[0]) : undefined
}

export async function deleteSubscription(
  id: string,
  userId: string,
): Promise<boolean> {
  if (!isUuid(id) || !isUuid(userId)) return false
  const result = await pool.query(
    `DELETE FROM subscriptions
     WHERE id = $1 AND user_id = $2`,
    [id, userId],
  )
  return (result.rowCount ?? 0) > 0
}
