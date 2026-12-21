export type BillingCycle = 'monthly' | 'yearly'

export type SubscriptionCategory =
  | 'AI Tools'
  | 'Hosting & Cloud'
  | 'Design'
  | 'Productivity'
  | 'Other'

export type SubscriptionStatus = 'active' | 'paused' | 'cancelled'

export interface Subscription {
  id: string
  name: string
  cost: number
  billingCycle: BillingCycle
  category: SubscriptionCategory
  nextRenewalDate: string
  status: SubscriptionStatus
  notes?: string
}

export type NewSubscriptionInput = Omit<Subscription, 'id'>

export const BILLING_CYCLES: readonly BillingCycle[] = ['monthly', 'yearly']

export const SUBSCRIPTION_CATEGORIES: readonly SubscriptionCategory[] = [
  'AI Tools',
  'Hosting & Cloud',
  'Design',
  'Productivity',
  'Other',
]

export const SUBSCRIPTION_STATUSES: readonly SubscriptionStatus[] = [
  'active',
  'paused',
  'cancelled',
]
