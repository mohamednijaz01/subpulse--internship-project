import type { BillingCycle, Subscription } from '../types/subscription'

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export function formatINR(amount: number): string {
  return inrFormatter.format(Math.round(amount))
}

export function getMonthlyEquivalent(
  cost: number,
  billingCycle: BillingCycle,
): number {
  return billingCycle === 'yearly' ? cost / 12 : cost
}

export function getAnnualEquivalent(
  cost: number,
  billingCycle: BillingCycle,
): number {
  return billingCycle === 'yearly' ? cost : cost * 12
}

/**
 * Parses an ISO date string (YYYY-MM-DD) as local midnight to avoid UTC offset drift.
 */
export function parseLocalDate(isoDate: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim())
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }
  return date
}

export function toISODate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function daysFromToday(offsetDays: number): string {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() + offsetDays)
  return toISODate(date)
}

export function getDaysUntilRenewal(isoDate: string): number | null {
  const target = parseLocalDate(isoDate)
  if (!target) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const diffMs = target.getTime() - today.getTime()
  return Math.round(diffMs / 86_400_000)
}

export function formatRenewalDate(isoDate: string): string {
  const date = parseLocalDate(isoDate)
  if (!date) return 'Invalid date'
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function isDueSoon(subscription: Pick<Subscription, 'status' | 'nextRenewalDate'>, days = 7): boolean {
  if (subscription.status !== 'active') return false
  const diff = getDaysUntilRenewal(subscription.nextRenewalDate)
  return diff !== null && diff <= days
}

export function isDueWithinDays(subscription: Pick<Subscription, 'status' | 'nextRenewalDate'>, days = 30): boolean {
  if (subscription.status !== 'active') return false
  const diff = getDaysUntilRenewal(subscription.nextRenewalDate)
  return diff !== null && diff >= 0 && diff <= days
}
