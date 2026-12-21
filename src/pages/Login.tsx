import { AlertCircle, ArrowRight, Eye, EyeOff, Info } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'

interface LoginErrors {
  email?: string
  password?: string
}

export function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<LoginErrors>({})
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: LoginErrors = {}
    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.'
    }

    if (!password) {
      nextErrors.password = 'Password is required.'
    } else if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setSubmittedEmail(null)
      return
    }

    // Future API hook (Module 02): POST /api/auth/login
    setSubmittedEmail(trimmedEmail)
  }

  const inputBase =
    'w-full rounded-sm border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-stone/60 transition-colors focus:outline-none'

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
              Module 01 · Auth Shell
            </span>

            <h1 className="mt-8 font-serif text-4xl leading-[1.1] tracking-[-0.015em] text-paper sm:text-[42px]">
              Keep every renewal <span className="italic text-paper/70">accounted for.</span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-paper/70">
              SubPulse tracks SaaS, hosting, AI, and design subscriptions in INR
              so unexpected auto-debits never interrupt your cash flow.
            </p>
          </div>

          <div className="mt-12 border-t border-paper/20 pt-6">
            <dl className="space-y-3 font-mono text-[11px]">
              <div className="flex items-center justify-between">
                <dt className="tracking-[0.08em] text-paper/60 uppercase">
                  Current Layer
                </dt>
                <dd className="text-paper">Frontend UI Shell</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="tracking-[0.08em] text-paper/60 uppercase">
                  Next Integration
                </dt>
                <dd className="text-paper">Module 02 · REST Auth</dd>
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
              Sign in to SubPulse
            </h2>

            {/* Module 02 Integration Notice */}
            <div className="mt-5 flex items-start gap-2.5 rounded-sm border border-rule bg-surface-subtle px-3.5 py-3 text-xs leading-relaxed text-stone">
              <Info
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber"
                strokeWidth={1.5}
              />
              <span>
                UI shell only in Module 01. Backend session verification and
                protected routes connect in <strong className="font-medium text-ink">Module 02</strong>.
              </span>
            </div>

            {submittedEmail && (
              <div
                role="status"
                className="mt-5 rounded-sm border border-emerald/40 bg-emerald/6 px-4 py-3 text-xs leading-relaxed text-ink"
              >
                <p className="font-medium text-emerald">
                  Validation passed — ready for Module 02 API
                </p>
                <p className="mt-0.5 text-stone">
                  Credentials for{' '}
                  <span className="font-mono text-ink">{submittedEmail}</span>{' '}
                  will be sent to <code className="font-mono">POST /api/auth/login</code>{' '}
                  once the backend service is wired.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block font-mono text-[11px] tracking-[0.12em] text-stone uppercase"
                >
                  Work Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (errors.email) setErrors((p) => ({ ...p, email: undefined }))
                    if (submittedEmail) setSubmittedEmail(null)
                  }}
                  placeholder="you@studio.in"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'login-email-error' : undefined}
                  className={`${inputBase} ${
                    errors.email
                      ? 'border-vermilion focus:border-vermilion'
                      : 'border-rule focus:border-ink'
                  }`}
                />
                {errors.email && (
                  <p
                    id="login-email-error"
                    className="mt-1.5 flex items-center gap-1.5 text-xs text-vermilion"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                    <span>{errors.email}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block font-mono text-[11px] tracking-[0.12em] text-stone uppercase"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      if (errors.password) {
                        setErrors((p) => ({ ...p, password: undefined }))
                      }
                      if (submittedEmail) setSubmittedEmail(null)
                    }}
                    placeholder="Minimum 8 characters"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? 'login-password-error' : undefined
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
                    id="login-password-error"
                    className="mt-1.5 flex items-center gap-1.5 text-xs text-vermilion"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                    <span>{errors.password}</span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-sm bg-ink px-4 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-emerald"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </form>

            <div className="mt-7 flex items-center justify-between border-t border-rule pt-5 text-xs text-stone">
              <span>Exploring Module 01?</span>
              <Link
                to="/"
                className="font-mono text-[11px] tracking-[0.08em] text-ink underline underline-offset-4 uppercase hover:text-emerald"
              >
                Return to Ledger
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
