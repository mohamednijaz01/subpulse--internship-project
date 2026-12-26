import { AlertCircle, ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ApiError } from '../lib/api'

type AuthMode = 'login' | 'register'

interface AuthFormErrors {
  name?: string
  email?: string
  password?: string
}

interface LocationState {
  from?: { pathname?: string }
}

export function Login() {
  const { isAuthenticated, isLoading: authLoading, login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo =
    (location.state as LocationState | null)?.from?.pathname || '/'

  const [mode, setMode] = useState<AuthMode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<AuthFormErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!authLoading && isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode)
    setErrors({})
    setFormError(null)
  }

  function validate(): AuthFormErrors {
    const nextErrors: AuthFormErrors = {}
    const trimmedEmail = email.trim()

    if (mode === 'register') {
      const trimmedName = name.trim()
      if (!trimmedName) {
        nextErrors.name = 'Full name is required.'
      } else if (trimmedName.length < 2) {
        nextErrors.name = 'Name must be at least 2 characters.'
      }
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.'
    }

    if (!password) {
      nextErrors.password = 'Password is required.'
    } else if (mode === 'register' && password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.'
    }

    return nextErrors
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validationErrors = validate()
    setErrors(validationErrors)
    setFormError(null)

    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setIsSubmitting(true)
    try {
      if (mode === 'register') {
        await register(name.trim(), email.trim(), password)
      } else {
        await login(email.trim(), password)
      }
      navigate(redirectTo, { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.errors.length > 0) {
          const fieldErrors: AuthFormErrors = {}
          for (const item of err.errors) {
            if (
              item.field === 'name' ||
              item.field === 'email' ||
              item.field === 'password'
            ) {
              fieldErrors[item.field] = item.message
            }
          }
          setErrors((prev) => ({ ...prev, ...fieldErrors }))
        }
        setFormError(err.message)
      } else {
        setFormError('Authentication failed. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const inputBase =
    'w-full rounded-sm border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-stone/60 transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-60'

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="grid grid-cols-1 overflow-hidden rounded-sm border border-rule bg-surface lg:grid-cols-12">
        {/* Left Editorial Column */}
        <section className="flex flex-col justify-between border-b border-rule bg-ink p-8 text-paper sm:p-10 lg:col-span-5 lg:border-r lg:border-b-0">
          <div>
            <span className="inline-flex items-center gap-2 border border-paper/25 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-paper/80 uppercase">
              <span
                className="h-1.5 w-1.5 rounded-full bg-emerald"
                aria-hidden="true"
              />
              Module 03 · Postgres + Auth API
            </span>

            <h1 className="mt-8 font-serif text-4xl leading-[1.1] tracking-[-0.015em] text-paper sm:text-[42px]">
              Keep every renewal{' '}
              <span className="italic text-paper/70">accounted for.</span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-paper/70">
              SubPulse tracks SaaS, hosting, AI, and design subscriptions in INR
              behind protected JWT-authenticated endpoints. New accounts start
              with 6 sample ledger entries so you can inspect renewal alerts
              immediately.
            </p>
          </div>

          <div className="mt-12 border-t border-paper/20 pt-6">
            <dl className="space-y-3 font-mono text-[11px]">
              <div className="flex items-center justify-between">
                <dt className="tracking-[0.08em] text-paper/60 uppercase">
                  Security Layer
                </dt>
                <dd className="text-paper">bcrypt + JWT Bearer</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="tracking-[0.08em] text-paper/60 uppercase">
                  Validation
                </dt>
                <dd className="text-paper">Zod Request Schemas</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="tracking-[0.08em] text-paper/60 uppercase">
                  Default Currency
                </dt>
                <dd className="text-paper tabular-nums">INR (₹)</dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Right Form Column */}
        <section className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="mx-auto w-full max-w-md">
            <p className="font-mono text-[11px] tracking-[0.14em] text-stone uppercase">
              Member Access
            </p>
            <h2 className="mt-2 font-serif text-3xl text-ink">
              {mode === 'login'
                ? 'Sign in to SubPulse'
                : 'Create your ledger account'}
            </h2>

            {/* Underline Mode Switcher */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="mt-6 flex gap-6 border-b border-rule"
            >
              {(
                [
                  { id: 'login', label: 'Sign In' },
                  { id: 'register', label: 'Create Account' },
                ] as const
              ).map((tab) => {
                const selected = mode === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    disabled={isSubmitting}
                    onClick={() => switchMode(tab.id)}
                    className={[
                      'relative pb-2.5 text-[13px] transition-colors',
                      selected
                        ? 'font-medium text-ink after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:bg-ink'
                        : 'text-stone hover:text-ink',
                    ].join(' ')}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>

            {formError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-sm border border-vermilion/40 bg-vermilion/8 px-4 py-3 text-xs leading-relaxed text-vermilion"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  strokeWidth={1.5}
                />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="mb-1.5 block font-mono text-[11px] tracking-[0.12em] text-stone uppercase"
                  >
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    disabled={isSubmitting}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value)
                      if (errors.name) {
                        setErrors((p) => ({ ...p, name: undefined }))
                      }
                      if (formError) setFormError(null)
                    }}
                    placeholder="Aarav Mehta"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'auth-name-error' : undefined}
                    className={`${inputBase} ${
                      errors.name
                        ? 'border-vermilion focus:border-vermilion'
                        : 'border-rule focus:border-ink'
                    }`}
                  />
                  {errors.name && (
                    <p
                      id="auth-name-error"
                      className="mt-1.5 flex items-center gap-1.5 text-xs text-vermilion"
                    >
                      <AlertCircle
                        className="h-3.5 w-3.5 shrink-0"
                        strokeWidth={1.5}
                      />
                      <span>{errors.name}</span>
                    </p>
                  )}
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1.5 block font-mono text-[11px] tracking-[0.12em] text-stone uppercase"
                >
                  Work Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  disabled={isSubmitting}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (errors.email) {
                      setErrors((p) => ({ ...p, email: undefined }))
                    }
                    if (formError) setFormError(null)
                  }}
                  placeholder="you@studio.in"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'auth-email-error' : undefined}
                  className={`${inputBase} ${
                    errors.email
                      ? 'border-vermilion focus:border-vermilion'
                      : 'border-rule focus:border-ink'
                  }`}
                />
                {errors.email && (
                  <p
                    id="auth-email-error"
                    className="mt-1.5 flex items-center gap-1.5 text-xs text-vermilion"
                  >
                    <AlertCircle
                      className="h-3.5 w-3.5 shrink-0"
                      strokeWidth={1.5}
                    />
                    <span>{errors.email}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="mb-1.5 block font-mono text-[11px] tracking-[0.12em] text-stone uppercase"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={
                      mode === 'register' ? 'new-password' : 'current-password'
                    }
                    disabled={isSubmitting}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      if (errors.password) {
                        setErrors((p) => ({ ...p, password: undefined }))
                      }
                      if (formError) setFormError(null)
                    }}
                    placeholder={
                      mode === 'register'
                        ? 'Minimum 8 characters'
                        : 'Enter your password'
                    }
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? 'auth-password-error' : undefined
                    }
                    className={`${inputBase} pr-10 ${
                      errors.password
                        ? 'border-vermilion focus:border-vermilion'
                        : 'border-rule focus:border-ink'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-stone transition-colors hover:text-ink"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" strokeWidth={1.5} />
                    ) : (
                      <Eye className="h-4 w-4" strokeWidth={1.5} />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p
                    id="auth-password-error"
                    className="mt-1.5 flex items-center gap-1.5 text-xs text-vermilion"
                  >
                    <AlertCircle
                      className="h-3.5 w-3.5 shrink-0"
                      strokeWidth={1.5}
                    />
                    <span>{errors.password}</span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-sm bg-ink px-4 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-emerald disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>
                  {isSubmitting
                    ? mode === 'register'
                      ? 'Creating account…'
                      : 'Signing in…'
                    : mode === 'register'
                      ? 'Create Account'
                      : 'Sign In'}
                </span>
                {!isSubmitting && (
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                )}
              </button>
            </form>

            <div className="mt-7 flex items-center justify-between border-t border-rule pt-5 text-xs text-stone">
              <span>
                {mode === 'login'
                  ? 'New to SubPulse?'
                  : 'Already have an account?'}
              </span>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() =>
                  switchMode(mode === 'login' ? 'register' : 'login')
                }
                className="font-mono text-[11px] tracking-[0.08em] text-ink underline underline-offset-4 uppercase hover:text-emerald"
              >
                {mode === 'login' ? 'Create Account' : 'Sign In'}
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
