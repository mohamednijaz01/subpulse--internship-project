import type { NextFunction, Response } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { findUserById } from '../store/memoryStore.js'
import type { AuthenticatedRequest } from '../types/index.js'

interface TokenPayload {
  sub: string
  email: string
  name: string
}

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const header = req.headers.authorization

  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      message: 'Authentication required. Provide a Bearer token.',
    })
    return
  }

  const token = header.slice('Bearer '.length).trim()
  if (!token) {
    res.status(401).json({
      success: false,
      message: 'Authentication token is missing.',
    })
    return
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret) as TokenPayload
    if (!decoded || typeof decoded.sub !== 'string') {
      res.status(401).json({
        success: false,
        message: 'Invalid authentication token.',
      })
      return
    }

    const user = findUserById(decoded.sub)
    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Session is no longer valid. Please sign in again.',
      })
      return
    }

    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
    }
    next()
  } catch (err) {
    const message =
      err instanceof jwt.TokenExpiredError
        ? 'Authentication token has expired. Please sign in again.'
        : 'Invalid or malformed authentication token.'

    res.status(401).json({
      success: false,
      message,
    })
  }
}
