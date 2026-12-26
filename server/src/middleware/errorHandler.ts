import type { NextFunction, Request, Response } from 'express'

export interface FieldError {
  field: string
  message: string
}

export class AppError extends Error {
  statusCode: number
  errors?: FieldError[]

  constructor(statusCode: number, message: string, errors?: FieldError[]) {
    super(message)
    this.name = 'AppError'
    this.statusCode = statusCode
    this.errors = errors
  }
}

interface PgErrorLike {
  code?: string
  detail?: string
}

const DB_UNAVAILABLE_CODES = new Set([
  'ECONNREFUSED',
  'ENOTFOUND',
  'ETIMEDOUT',
  '08001',
  '08006',
  '57P01',
  '57P03',
])

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    })
    return
  }

  if (
    err instanceof SyntaxError &&
    'status' in err &&
    (err as { status?: number }).status === 400
  ) {
    res.status(400).json({
      success: false,
      message: 'Malformed JSON request body.',
    })
    return
  }

  if (typeof err === 'object' && err !== null) {
    const pgErr = err as PgErrorLike
    if (pgErr.code === '23505') {
      res.status(409).json({
        success: false,
        message: 'A record with this unique value already exists.',
      })
      return
    }
    if (pgErr.code === '23514') {
      res.status(400).json({
        success: false,
        message: 'Request violates a database validation constraint.',
      })
      return
    }
    if (pgErr.code === '22P02') {
      res.status(400).json({
        success: false,
        message: 'Invalid identifier or value format.',
      })
      return
    }
    if (pgErr.code && DB_UNAVAILABLE_CODES.has(pgErr.code)) {
      console.error('[db unavailable]', pgErr.code, err)
      res.status(503).json({
        success: false,
        message: 'Database is temporarily unavailable. Please try again shortly.',
      })
      return
    }
  }

  console.error('[server error]', err)
  res.status(500).json({
    success: false,
    message: 'Internal server error.',
  })
}
