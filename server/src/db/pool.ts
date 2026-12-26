import { Pool } from 'pg'
import { env } from '../config/env.js'

/**
 * Shared PostgreSQL connection pool.
 * Free-tier hosted Postgres (Supabase / Neon / Render) benefits from a modest pool size
 * and SSL enabled automatically when running in production or against hosted URLs.
 */
export const pool = new Pool({
  connectionString: env.databaseUrl || undefined,
  ssl: env.dbSsl ? { rejectUnauthorized: false } : undefined,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
})

pool.on('error', (err) => {
  console.error('[db] Unexpected error on idle PostgreSQL client:', err.message)
})

export interface DbHealthStatus {
  connected: boolean
  error?: string
}

export async function verifyDbConnection(): Promise<DbHealthStatus> {
  if (!env.databaseUrl) {
    return {
      connected: false,
      error: 'DATABASE_URL is not configured.',
    }
  }

  try {
    await pool.query('SELECT 1')
    return { connected: true }
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to connect to PostgreSQL.'
    return { connected: false, error: message }
  }
}

export async function closeDbPool(): Promise<void> {
  await pool.end()
}
