import cors from 'cors'
import express from 'express'
import { env } from './config/env.js'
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

// Health check
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    data: {
      service: 'subpulse-api',
      module: '02',
      status: 'ok',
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

app.listen(env.port, () => {
  console.log(
    `[subpulse-api] listening on http://localhost:${env.port} (${env.nodeEnv})`,
  )
  console.log(`[subpulse-api] allowed CORS origins: ${env.corsOrigins.join(', ')}`)
})
