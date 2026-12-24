export interface ApiFieldError {
  field: string
  message: string
}

interface ApiEnvelope<T> {
  success: boolean
  data?: T
  message?: string
  errors?: ApiFieldError[]
}

export class ApiError extends Error {
  status: number
  errors: ApiFieldError[]

  constructor(status: number, message: string, errors: ApiFieldError[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:4000'
).replace(/\/+$/, '')

const TOKEN_STORAGE_KEY = 'subpulse_auth_token'

export function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

export function setStoredToken(token: string): void {
  try {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function clearStoredToken(): void {
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
  token?: string | null
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, headers: customHeaders, token, ...rest } = options
  const resolvedToken = token === undefined ? getStoredToken() : token

  const headers = new Headers(customHeaders)
  if (body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  if (resolvedToken) {
    headers.set('Authorization', `Bearer ${resolvedToken}`)
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(
      0,
      `Unable to reach the SubPulse API at ${API_BASE_URL}. Confirm the backend server is running.`,
    )
  }

  let payload: ApiEnvelope<T> | null = null
  try {
    payload = (await response.json()) as ApiEnvelope<T>
  } catch {
    payload = null
  }

  if (!response.ok || !payload?.success) {
    const message =
      payload?.message || `Request failed with status ${response.status}.`
    const errors = Array.isArray(payload?.errors) ? payload.errors : []
    throw new ApiError(response.status, message, errors)
  }

  return payload.data as T
}
