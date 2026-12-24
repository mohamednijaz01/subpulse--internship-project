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
  userId?: string
  name: string
  description?: string
  cost: number
  billingCycle: BillingCycle
  category: SubscriptionCategory
  nextRenewalDate: string
  status: SubscriptionStatus
  createdAt?: string
  updatedAt?: string
}

export type NewSubscriptionInput = Pick<
  Subscription,
  | 'name'
  | 'description'
  | 'cost'
  | 'billingCycle'
  | 'category'
  | 'nextRenewalDate'
  | 'status'
>

export type UpdateSubscriptionInput = Partial<NewSubscriptionInput>

export interface PublicUser {
  id: string
  name: string
  email: string
  createdAt: string
}

export interface AuthResponseData {
  token: string
  user: PublicUser
}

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
