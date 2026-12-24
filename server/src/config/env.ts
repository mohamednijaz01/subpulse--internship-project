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

const corsOrigins = (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean)

export const env = {
  nodeEnv,
  port,
  jwtSecret: rawJwtSecret || 'subpulse-dev-only-jwt-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN?.trim() || '7d',
  corsOrigins,
  seedNewUsers: process.env.SEED_NEW_USERS !== 'false',
} as const
