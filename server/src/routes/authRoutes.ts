import bcrypt from 'bcryptjs'
import { Router, type Response } from 'express'
import jwt, { type SignOptions } from 'jsonwebtoken'
import { env } from '../config/env.js'
import { requireAuth } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'
import { validateBody } from '../middleware/validate.js'
import { loginSchema, registerSchema } from '../schemas/authSchemas.js'
import {
  createUser,
  findUserByEmail,
  findUserById,
  toPublicUser,
} from '../store/memoryStore.js'
import type { AuthenticatedRequest, User } from '../types/index.js'

const router = Router()

function signToken(user: Pick<User, 'id' | 'email' | 'name'>): string {
  const options: SignOptions = {
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  }
  return jwt.sign(
    { sub: user.id, email: user.email, name: user.name },
    env.jwtSecret,
    options,
  )
}

// POST /api/auth/register
router.post(
  '/register',
  validateBody(registerSchema),
  async (req, res: Response, next) => {
    try {
      const { name, email, password } = req.body as {
        name: string
        email: string
        password: string
      }

      const existing = findUserByEmail(email)
      if (existing) {
        throw new AppError(409, 'An account with this email already exists.')
      }

      const passwordHash = await bcrypt.hash(password, 10)
      const user = createUser({
        name,
        email,
        passwordHash,
        seedSubscriptions: env.seedNewUsers,
      })

      const token = signToken(user)
      res.status(201).json({
        success: true,
        data: {
          token,
          user: toPublicUser(user),
        },
      })
    } catch (err) {
      next(err)
    }
  },
)

// POST /api/auth/login
router.post(
  '/login',
  validateBody(loginSchema),
  async (req, res: Response, next) => {
    try {
      const { email, password } = req.body as {
        email: string
        password: string
      }

      const user = findUserByEmail(email)
      if (!user) {
        throw new AppError(401, 'Invalid email or password.')
      }

      const isMatch = await bcrypt.compare(password, user.passwordHash)
      if (!isMatch) {
        throw new AppError(401, 'Invalid email or password.')
      }

      const token = signToken(user)
      res.status(200).json({
        success: true,
        data: {
          token,
          user: toPublicUser(user),
        },
      })
    } catch (err) {
      next(err)
    }
  },
)

// GET /api/auth/me (Protected)
router.get('/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user ? findUserById(req.user.id) : undefined
  if (!user) {
    res.status(401).json({
      success: false,
      message: 'Session is no longer valid. Please sign in again.',
    })
    return
  }

  res.status(200).json({
    success: true,
    data: {
      user: toPublicUser(user),
    },
  })
})

export default router
