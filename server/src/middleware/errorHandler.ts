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

  console.error('[server error]', err)
  res.status(500).json({
    success: false,
    message: 'Internal server error.',
  })
}
