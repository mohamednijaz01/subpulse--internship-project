import dotenv from 'dotenv'

dotenv.config()

const nodeEnv = process.env.NODE_ENV ?? 'development'
const rawPort = Number(process.env.PORT ?? 4000)
const port = Number.isFinite(rawPort) && rawPort > 0 ? rawPort : 4000

const rawJwtSecret = process.env.JWT_SECRET?.trim()
if (!rawJwtSecret && nodeEnv === 'production') {
  throw new Error('JWT_SECRET environment variable is required in production.')
}
if (!rawJwtSecret) {
  console.warn(
    '[env] JWT_SECRET is not set. Using a temporary development fallback secret.',
  )
}

const rawDatabaseUrl = process.env.DATABASE_URL?.trim() || ''
if (!rawDatabaseUrl && nodeEnv === 'production') {
  throw new Error('DATABASE_URL environment variable is required in production.')
}
if (!rawDatabaseUrl) {
  console.warn(
    '[env] DATABASE_URL is not set. Database endpoints and /api/health will report disconnected until configured.',
  )
}

function shouldUseSsl(connectionString: string): boolean {
  const override = process.env.DB_SSL?.trim().toLowerCase()
  if (override === 'true') return true
  if (override === 'false') return false
  if (nodeEnv === 'production') return true

  const lower = connectionString.toLowerCase()
  return (
    lower.includes('sslmode=require') ||
    lower.includes('supabase') ||
    lower.includes('neon.tech') ||
    lower.includes('render.com')
  )
}

const corsOrigins = (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean)

export const env = {
  nodeEnv,
  port,
  databaseUrl: rawDatabaseUrl,
  dbSsl: shouldUseSsl(rawDatabaseUrl),
  jwtSecret: rawJwtSecret || 'subpulse-dev-only-jwt-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN?.trim() || '7d',
  corsOrigins,
  seedNewUsers: process.env.SEED_NEW_USERS !== 'false',
} as const
