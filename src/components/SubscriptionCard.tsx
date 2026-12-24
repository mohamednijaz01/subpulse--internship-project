import { Calendar, Pause, Play, Trash2 } from 'lucide-react'
import type {
  Subscription,
  SubscriptionCategory,
  SubscriptionStatus,
} from '../types/subscription'
import {
  formatINR,
  formatRenewalDate,
  getDaysUntilRenewal,
  getMonthlyEquivalent,
  isDueSoon,
} from '../utils/format'

export interface SubscriptionCardProps {
  subscription: Subscription
  onTogglePause?: (id: string) => void
  onDelete?: (id: string) => void
  layout?: 'grid' | 'compact'
  preview?: boolean
  isBusy?: boolean
}

const CATEGORY_INDEX: Record<SubscriptionCategory, string> = {
  'AI Tools': '01',
  'Hosting & Cloud': '02',
  Design: '03',
  Productivity: '04',
  Other: '05',
}

const STATUS_META: Record<
  SubscriptionStatus,
  { label: string; dot: string; text: string }
> = {
  active: {
    label: 'Active',
    dot: 'bg-emerald',
    text: 'text-emerald',
  },
  paused: {
    label: 'Paused',
    dot: 'bg-amber',
    text: 'text-amber',
  },
  cancelled: {
    label: 'Cancelled',
    dot: 'bg-stone',
    text: 'text-stone',
  },
}

function getDueBadge(daysLeft: number | null): string | null {
  if (daysLeft === null) return null
  if (daysLeft < 0) return `OVERDUE ${Math.abs(daysLeft)}d`
  if (daysLeft === 0) return 'DUE TODAY'
  if (daysLeft <= 7) return `IN ${daysLeft}d`
  return null
}

export function SubscriptionCard({
  subscription,
  onTogglePause,
  onDelete,
  layout = 'grid',
  preview = false,
  isBusy = false,
}: SubscriptionCardProps) {
  const {
    id,
    name,
    cost,
    billingCycle,
    category,
    nextRenewalDate,
    status,
    description,
  } = subscription
  const statusMeta = STATUS_META[status]
  const dueSoon = isDueSoon(subscription, 7)
  const daysLeft = getDaysUntilRenewal(nextRenewalDate)
  const dueBadge = status === 'active' ? getDueBadge(daysLeft) : null
  const monthlyEquivalent = getMonthlyEquivalent(cost, billingCycle)
  const isPaused = status === 'paused'

  if (layout === 'compact') {
    return (
      <article
        aria-busy={isBusy}
        className={[
          'grid grid-cols-1 items-center gap-3 border-b border-rule px-4 py-3.5 transition-colors sm:grid-cols-12 sm:px-5',
          isPaused ? 'bg-surface-subtle' : 'bg-surface hover:bg-surface-subtle',
          isBusy ? 'opacity-65' : '',
        ].join(' ')}
      >
        <div className="min-w-0 sm:col-span-4">
          <div className="flex items-center gap-2">
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusMeta.dot}`}
              aria-hidden="true"
            />
            <h3
              className={`truncate text-sm font-medium ${
                isPaused ? 'text-stone' : 'text-ink'
              }`}
            >
              {name}
            </h3>
          </div>
          <p className="mt-0.5 pl-3.5 font-mono text-[10px] tracking-[0.1em] text-stone uppercase">
            {CATEGORY_INDEX[category]} · {category}
          </p>
        </div>

        <div className="sm:col-span-3">
          <span className="font-mono text-sm font-medium text-ink tabular-nums">
            {formatINR(cost)}
          </span>
          <span className="ml-1 font-mono text-[11px] text-stone">
            /{billingCycle === 'monthly' ? 'mo' : 'yr'}
          </span>
          {billingCycle === 'yearly' && (
            <span className="ml-2 font-mono text-[10px] text-stone tabular-nums">
              ≈ {formatINR(monthlyEquivalent)}/mo
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 sm:col-span-3">
          <Calendar
            className={`h-3.5 w-3.5 shrink-0 ${
              dueSoon ? 'text-vermilion' : 'text-stone'
            }`}
            strokeWidth={1.5}
          />
          <span
            className={`font-mono text-xs tabular-nums ${
              dueSoon ? 'font-medium text-vermilion' : 'text-stone'
            }`}
          >
            {formatRenewalDate(nextRenewalDate)}
          </span>
          {dueBadge && (
            <span className="border border-vermilion/40 bg-vermilion/8 px-1.5 py-0.5 font-mono text-[9px] font-medium tracking-[0.08em] text-vermilion tabular-nums">
              {dueBadge}
            </span>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 sm:col-span-2">
          {!preview && (
            <>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onTogglePause?.(id)}
                title={isPaused ? 'Resume subscription' : 'Pause subscription'}
                className="inline-flex h-8 items-center gap-1 rounded-sm border border-rule bg-surface px-2.5 font-mono text-[10px] tracking-[0.08em] text-ink uppercase transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isPaused ? (
                  <Play className="h-3 w-3" strokeWidth={1.5} />
                ) : (
                  <Pause className="h-3 w-3" strokeWidth={1.5} />
                )}
                <span>{isPaused ? 'Resume' : 'Pause'}</span>
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onDelete?.(id)}
                aria-label={`Delete ${name}`}
                title={`Delete ${name}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-rule bg-surface text-stone transition-colors hover:border-vermilion hover:text-vermilion disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </>
          )}
        </div>
      </article>
    )
  }

  return (
    <article
      aria-busy={isBusy}
      className={[
        'group flex h-full flex-col justify-between rounded-sm border transition-colors',
        dueSoon
          ? 'border-rule hover:border-vermilion/70'
          : 'border-rule hover:border-rule-strong',
        isPaused ? 'bg-surface-subtle' : 'bg-surface',
        isBusy ? 'opacity-65' : '',
      ].join(' ')}
    >
      {/* Top urgency hairline when due within 7 days */}
      {dueSoon && <div className="h-[2px] w-full bg-vermilion" aria-hidden="true" />}

      <div className="flex flex-1 flex-col p-5">
        {/* Top Metadata Row */}
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 border border-rule bg-surface-subtle px-2 py-0.5 font-mono text-[10px] tracking-[0.1em] text-stone uppercase">
            <span className="text-ink tabular-nums">{CATEGORY_INDEX[category]}</span>
            <span className="text-rule-strong">/</span>
            <span>{category}</span>
          </span>

          <span
            className={`inline-flex items-center gap-1.5 font-mono text-[10px] font-medium tracking-[0.1em] uppercase ${statusMeta.text}`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`}
              aria-hidden="true"
            />
            {statusMeta.label}
          </span>
        </div>

        {/* Name & Description */}
        <div className="mt-5">
          <h3
            className={`text-[17px] font-medium tracking-[-0.015em] ${
              isPaused ? 'text-stone' : 'text-ink'
            }`}
          >
            {name || 'Untitled Entry'}
          </h3>
          <p className="mt-1 line-clamp-2 min-h-[2rem] text-xs leading-relaxed text-stone">
            {description || 'No ledger memo attached.'}
          </p>
        </div>

        {/* Pricing Block */}
        <div className="mt-6 flex items-baseline justify-between gap-2">
          <div>
            <span className="font-mono text-2xl font-medium tracking-[-0.03em] text-ink tabular-nums">
              {formatINR(cost)}
            </span>
            <span className="ml-1 font-mono text-xs text-stone">
              /{billingCycle === 'monthly' ? 'mo' : 'yr'}
            </span>
          </div>

          {billingCycle === 'yearly' && (
            <span className="font-mono text-[11px] text-stone tabular-nums">
              ≈ {formatINR(monthlyEquivalent)}/mo
            </span>
          )}
        </div>
      </div>

      {/* Hairline Footer: Renewal Date + Controls */}
      <div className="border-t border-rule px-5 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Calendar
              className={`h-3.5 w-3.5 shrink-0 ${
                dueSoon ? 'text-vermilion' : 'text-stone'
              }`}
              strokeWidth={1.5}
            />
            <span className="font-mono text-[10px] tracking-[0.08em] text-stone uppercase">
              Renews
            </span>
            <span
              className={`font-mono text-[11px] tabular-nums ${
                dueSoon ? 'font-medium text-vermilion' : 'text-ink'
              }`}
            >
              {formatRenewalDate(nextRenewalDate)}
            </span>
          </div>

          {dueBadge && (
            <span className="border border-vermilion/40 px-1.5 py-0.5 font-mono text-[9px] font-medium tracking-[0.08em] text-vermilion tabular-nums">
              {dueBadge}
            </span>
          )}
        </div>

        {!preview ? (
          <div className="mt-3 flex items-center justify-between border-t border-rule/70 pt-3">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onTogglePause?.(id)}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.08em] text-ink uppercase transition-colors hover:text-amber disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPaused ? (
                <>
                  <Play className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Resume</span>
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Pause</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={isBusy}
              onClick={() => onDelete?.(id)}
              aria-label={`Delete ${name}`}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.08em] text-stone uppercase transition-colors hover:text-vermilion disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Delete</span>
            </button>
          </div>
        ) : (
          <div className="mt-3 border-t border-rule/70 pt-3 font-mono text-[10px] tracking-[0.1em] text-stone uppercase">
            Ledger preview · Ready to record
          </div>
        )}
      </div>
    </article>
  )
}
