import cors from 'cors'
import express from 'express'
import { env } from './config/env.js'
import { closeDbPool, verifyDbConnection } from './db/pool.js'
import {
  AppError,
  errorHandler,
  notFoundHandler,
} from './middleware/errorHandler.js'
import authRoutes from './routes/authRoutes.js'
import subscriptionRoutes from './routes/subscriptionRoutes.js'

const app = express()

app.use(
  cors({
    origin(origin, callback) {
      // Allow server-to-server requests / curl without an Origin header
      if (!origin) {
        callback(null, true)
        return
      }
      const normalized = origin.replace(/\/+$/, '')
      if (env.corsOrigins.includes(normalized)) {
        callback(null, true)
        return
      }
      callback(new AppError(403, `Origin ${origin} is not allowed by CORS policy.`))
    },
    credentials: true,
  }),
)

app.use(express.json({ limit: '1mb' }))

// Health check with live PostgreSQL probe
app.get('/api/health', async (_req, res) => {
  const dbHealth = await verifyDbConnection()

  if (!dbHealth.connected) {
    res.status(503).json({
      success: false,
      message: 'Database connection unavailable',
      data: {
        service: 'subpulse-api',
        module: '03',
        status: 'degraded',
        db: 'disconnected',
        timestamp: new Date().toISOString(),
      },
    })
    return
  }

  res.status(200).json({
    success: true,
    data: {
      service: 'subpulse-api',
      module: '03',
      status: 'ok',
      db: 'connected',
      timestamp: new Date().toISOString(),
    },
  })
})

// API routes
app.use('/api/auth', authRoutes)
app.use('/api/subscriptions', subscriptionRoutes)

// 404 & global error handling
app.use(notFoundHandler)
app.use(errorHandler)

const server = app.listen(env.port, async () => {
  console.log(
    `[subpulse-api] listening on http://localhost:${env.port} (${env.nodeEnv})`,
  )
  console.log(`[subpulse-api] allowed CORS origins: ${env.corsOrigins.join(', ')}`)
  const dbHealth = await verifyDbConnection()
  if (dbHealth.connected) {
    console.log(`[subpulse-api] PostgreSQL connected (SSL: ${env.dbSsl})`)
  } else {
    console.warn(`[subpulse-api] PostgreSQL unreachable: ${dbHealth.error}`)
  }
})

function handleShutdown(signal: string) {
  console.log(`[subpulse-api] received ${signal}, shutting down gracefully...`)
  server.close(async () => {
    await closeDbPool()
    process.exit(0)
  })
}

process.on('SIGTERM', () => handleShutdown('SIGTERM'))
process.on('SIGINT', () => handleShutdown('SIGINT'))
