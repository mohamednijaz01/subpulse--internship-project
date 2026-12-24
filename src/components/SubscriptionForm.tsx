import { AlertCircle, CheckCircle2, Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '../lib/api'
import {
  BILLING_CYCLES,
  SUBSCRIPTION_CATEGORIES,
  type BillingCycle,
  type NewSubscriptionInput,
  type Subscription,
  type SubscriptionCategory,
  type SubscriptionStatus,
} from '../types/subscription'
import { daysFromToday, formatINR, parseLocalDate } from '../utils/format'

export interface SubscriptionFormValues {
  name: string
  cost: string
  billingCycle: BillingCycle
  category: SubscriptionCategory
  nextRenewalDate: string
  status: SubscriptionStatus
  description: string
}

interface FormErrors {
  name?: string
  cost?: string
  nextRenewalDate?: string
  category?: string
  billingCycle?: string
  description?: string
}

export interface SubscriptionFormProps {
  onSubmit: (input: NewSubscriptionInput) => Promise<Subscription>
  onValuesChange?: (values: SubscriptionFormValues) => void
  initialValues?: Partial<SubscriptionFormValues>
}

const DEFAULT_VALUES: SubscriptionFormValues = {
  name: '',
  cost: '',
  billingCycle: 'monthly',
  category: 'AI Tools',
  nextRenewalDate: daysFromToday(14),
  status: 'active',
  description: '',
}

function validateForm(values: SubscriptionFormValues): FormErrors {
  const errors: FormErrors = {}
  const trimmedName = values.name.trim()

  if (!trimmedName) {
    errors.name = 'Subscription name is required.'
  } else if (trimmedName.length < 2) {
    errors.name = 'Name must be at least 2 characters.'
  }

  const parsedCost = Number(values.cost)
  if (!values.cost.trim()) {
    errors.cost = 'Enter the renewal cost in INR.'
  } else if (!Number.isFinite(parsedCost) || parsedCost <= 0) {
    errors.cost = 'Cost must be a positive number greater than ₹0.'
  } else if (parsedCost > 10_000_000) {
    errors.cost = 'Cost looks unusually high. Please verify the amount.'
  }

  if (!values.nextRenewalDate.trim()) {
    errors.nextRenewalDate = 'Select the next billing date.'
  } else if (!parseLocalDate(values.nextRenewalDate)) {
    errors.nextRenewalDate = 'Enter a valid calendar date (YYYY-MM-DD).'
  }

  if (!SUBSCRIPTION_CATEGORIES.includes(values.category)) {
    errors.category = 'Choose a valid category.'
  }

  if (!BILLING_CYCLES.includes(values.billingCycle)) {
    errors.billingCycle = 'Choose monthly or yearly billing.'
  }

  if (values.description.trim().length > 200) {
    errors.description = 'Description must be at most 200 characters.'
  }

  return errors
}

export function SubscriptionForm({
  onSubmit,
  onValuesChange,
  initialValues,
}: SubscriptionFormProps) {
  const [values, setValues] = useState<SubscriptionFormValues>({
    ...DEFAULT_VALUES,
    ...initialValues,
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedEntry, setSubmittedEntry] = useState<Subscription | null>(null)

  function updateField<K extends keyof SubscriptionFormValues>(
    field: K,
    value: SubscriptionFormValues[K],
  ) {
    const next = { ...values, [field]: value }
    setValues(next)
    onValuesChange?.(next)

    if (submittedEntry) setSubmittedEntry(null)
    if (submitError) setSubmitError(null)
    if (field in errors && errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validationErrors = validateForm(values)
    setErrors(validationErrors)
    setSubmitError(null)

    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setIsSubmitting(true)
    try {
      const created = await onSubmit({
        name: values.name.trim(),
        cost: Math.round(Number(values.cost) * 100) / 100,
        billingCycle: values.billingCycle,
        category: values.category,
        nextRenewalDate: values.nextRenewalDate,
        status: values.status,
        description: values.description.trim() || undefined,
      })

      setSubmittedEntry(created)
      const resetValues = { ...DEFAULT_VALUES }
      setValues(resetValues)
      onValuesChange?.(resetValues)
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.errors.length > 0) {
          const fieldErrors: FormErrors = {}
          for (const item of err.errors) {
            if (item.field in DEFAULT_VALUES) {
              fieldErrors[item.field as keyof FormErrors] = item.message
            }
          }
          setErrors((prev) => ({ ...prev, ...fieldErrors }))
        }
        setSubmitError(err.message)
      } else {
        setSubmitError('Unable to save this subscription. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const inputBase =
    'w-full rounded-sm border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-stone/60 transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-60'

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Confirmation Banner */}
      {submittedEntry && (
        <div
          role="status"
          className="flex flex-col justify-between gap-3 rounded-sm border border-emerald/40 bg-emerald/6 px-4 py-3.5 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald"
              strokeWidth={1.5}
            />
            <div className="text-xs leading-relaxed text-ink">
              <p className="font-medium">Entry recorded in ledger</p>
              <p className="text-stone">
                <span className="font-medium text-ink">
                  {submittedEntry.name}
                </span>{' '}
                (
                <span className="font-mono tabular-nums">
                  {formatINR(submittedEntry.cost)}/
                  {submittedEntry.billingCycle === 'monthly' ? 'mo' : 'yr'}
                </span>
                ) has been saved to your account.
              </p>
            </div>
          </div>

          <Link
            to="/"
            className="shrink-0 font-mono text-[11px] font-medium tracking-[0.08em] text-emerald underline underline-offset-4 uppercase hover:text-ink"
          >
            View Ledger →
          </Link>
        </div>
      )}

      {/* API Error Banner */}
      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-sm border border-vermilion/40 bg-vermilion/8 px-4 py-3 text-xs text-vermilion"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} />
          <span>{submitError}</span>
        </div>
      )}

      {/* Name */}
      <div>
        <label
          htmlFor="sub-name"
          className="mb-1.5 flex items-center justify-between font-mono text-[11px] tracking-[0.12em] text-stone uppercase"
        >
          <span>Service Name *</span>
          <span className="text-[10px]">01</span>
        </label>
        <input
          id="sub-name"
          type="text"
          disabled={isSubmitting}
          value={values.name}
          onChange={(e) => updateField('name', e.target.value)}
          placeholder="e.g., Figma Professional, Linear, AWS Lightsail"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'sub-name-error' : undefined}
          className={`${inputBase} ${
            errors.name
              ? 'border-vermilion focus:border-vermilion'
              : 'border-rule focus:border-ink'
          }`}
        />
        {errors.name && (
          <p
            id="sub-name-error"
            className="mt-1.5 flex items-center gap-1.5 text-xs text-vermilion"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            <span>{errors.name}</span>
          </p>
        )}
      </div>

      {/* Cost & Billing Cycle */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="sub-cost"
            className="mb-1.5 flex items-center justify-between font-mono text-[11px] tracking-[0.12em] text-stone uppercase"
          >
            <span>Amount (INR ₹) *</span>
            <span className="text-[10px]">02</span>
          </label>
          <div className="relative">
            <span
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 font-mono text-sm text-stone"
              aria-hidden="true"
            >
              ₹
            </span>
            <input
              id="sub-cost"
              type="number"
              inputMode="decimal"
              min="1"
              step="any"
              disabled={isSubmitting}
              value={values.cost}
              onChange={(e) => updateField('cost', e.target.value)}
              placeholder="1999"
              aria-invalid={Boolean(errors.cost)}
              aria-describedby={errors.cost ? 'sub-cost-error' : undefined}
              className={`${inputBase} pl-8 font-mono tabular-nums ${
                errors.cost
                  ? 'border-vermilion focus:border-vermilion'
                  : 'border-rule focus:border-ink'
              }`}
            />
          </div>
          {errors.cost && (
            <p
              id="sub-cost-error"
              className="mt-1.5 flex items-center gap-1.5 text-xs text-vermilion"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
              <span>{errors.cost}</span>
            </p>
          )}
        </div>

        <div>
          <span className="mb-1.5 flex items-center justify-between font-mono text-[11px] tracking-[0.12em] text-stone uppercase">
            <span>Billing Cycle *</span>
            <span className="text-[10px]">03</span>
          </span>
          <div
            role="radiogroup"
            aria-label="Billing cycle"
            className="grid grid-cols-2 rounded-sm border border-rule bg-surface-subtle p-0.5"
          >
            {BILLING_CYCLES.map((cycle) => {
              const selected = values.billingCycle === cycle
              return (
                <button
                  key={cycle}
                  type="button"
                  role="radio"
                  disabled={isSubmitting}
                  aria-checked={selected}
                  onClick={() => updateField('billingCycle', cycle)}
                  className={[
                    'rounded-sm py-2 font-mono text-xs tracking-[0.06em] uppercase transition-colors disabled:cursor-not-allowed disabled:opacity-60',
                    selected
                      ? 'bg-ink text-paper'
                      : 'text-stone hover:text-ink',
                  ].join(' ')}
                >
                  {cycle}
                </button>
              )
            })}
          </div>
          {errors.billingCycle && (
            <p className="mt-1.5 text-xs text-vermilion">{errors.billingCycle}</p>
          )}
        </div>
      </div>

      {/* Category & Renewal Date */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="sub-category"
            className="mb-1.5 flex items-center justify-between font-mono text-[11px] tracking-[0.12em] text-stone uppercase"
          >
            <span>Category *</span>
            <span className="text-[10px]">04</span>
          </label>
          <select
            id="sub-category"
            disabled={isSubmitting}
            value={values.category}
            onChange={(e) =>
              updateField('category', e.target.value as SubscriptionCategory)
            }
            className={`${inputBase} border-rule focus:border-ink`}
          >
            {SUBSCRIPTION_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="mt-1.5 text-xs text-vermilion">{errors.category}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="sub-renewal-date"
            className="mb-1.5 flex items-center justify-between font-mono text-[11px] tracking-[0.12em] text-stone uppercase"
          >
            <span>Next Renewal Date *</span>
            <span className="text-[10px]">05</span>
          </label>
          <input
            id="sub-renewal-date"
            type="date"
            disabled={isSubmitting}
            value={values.nextRenewalDate}
            onChange={(e) => updateField('nextRenewalDate', e.target.value)}
            aria-invalid={Boolean(errors.nextRenewalDate)}
            aria-describedby={
              errors.nextRenewalDate ? 'sub-renewal-error' : undefined
            }
            className={`${inputBase} font-mono tabular-nums ${
              errors.nextRenewalDate
                ? 'border-vermilion focus:border-vermilion'
                : 'border-rule focus:border-ink'
            }`}
          />
          {errors.nextRenewalDate && (
            <p
              id="sub-renewal-error"
              className="mt-1.5 flex items-center gap-1.5 text-xs text-vermilion"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
              <span>{errors.nextRenewalDate}</span>
            </p>
          )}
        </div>
      </div>

      {/* Initial Status */}
      <div>
        <span className="mb-1.5 flex items-center justify-between font-mono text-[11px] tracking-[0.12em] text-stone uppercase">
          <span>Initial Status</span>
          <span className="text-[10px]">06</span>
        </span>
        <div className="flex flex-wrap gap-2">
          {(['active', 'paused'] as const).map((statusOption) => {
            const selected = values.status === statusOption
            const isPausedOption = statusOption === 'paused'
            return (
              <button
                key={statusOption}
                type="button"
                disabled={isSubmitting}
                onClick={() => updateField('status', statusOption)}
                className={[
                  'inline-flex items-center gap-2 rounded-sm border px-3.5 py-2 font-mono text-xs tracking-[0.06em] uppercase transition-colors disabled:cursor-not-allowed disabled:opacity-60',
                  selected
                    ? isPausedOption
                      ? 'border-amber bg-amber/8 text-amber'
                      : 'border-emerald bg-emerald/8 text-emerald'
                    : 'border-rule bg-surface text-stone hover:border-ink hover:text-ink',
                ].join(' ')}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isPausedOption ? 'bg-amber' : 'bg-emerald'
                  }`}
                  aria-hidden="true"
                />
                {statusOption}
              </button>
            )
          })}
        </div>
      </div>

      {/* Description */}
      <div>
        <label
          htmlFor="sub-description"
          className="mb-1.5 flex items-center justify-between font-mono text-[11px] tracking-[0.12em] text-stone uppercase"
        >
          <span>Description / Memo (Optional)</span>
          <span className="text-[10px]">07</span>
        </label>
        <input
          id="sub-description"
          type="text"
          maxLength={200}
          disabled={isSubmitting}
          value={values.description}
          onChange={(e) => updateField('description', e.target.value)}
          placeholder="Client project, card ending in 4012, or seat note"
          className={`${inputBase} ${
            errors.description
              ? 'border-vermilion focus:border-vermilion'
              : 'border-rule focus:border-ink'
          }`}
        />
        {errors.description && (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-vermilion">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            <span>{errors.description}</span>
          </p>
        )}
      </div>

      {/* Submit */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-5">
        <p className="font-mono text-[11px] text-stone">
          All amounts stored in INR (₹).
        </p>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-sm bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-emerald disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Plus className="h-4 w-4" strokeWidth={1.5} />
          <span>{isSubmitting ? 'Saving Entry…' : 'Record Entry'}</span>
        </button>
      </div>
    </form>
  )
}
