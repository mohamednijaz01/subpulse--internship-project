import type { Request } from 'express'

export type BillingCycle = 'monthly' | 'yearly'

export type SubscriptionCategory =
  | 'AI Tools'
  | 'Hosting & Cloud'
  | 'Design'
  | 'Productivity'
  | 'Other'

export type SubscriptionStatus = 'active' | 'paused' | 'cancelled'

export const BILLING_CYCLES = ['monthly', 'yearly'] as const
export const SUBSCRIPTION_CATEGORIES = [
  'AI Tools',
  'Hosting & Cloud',
  'Design',
  'Productivity',
  'Other',
] as const
export const SUBSCRIPTION_STATUSES = ['active', 'paused', 'cancelled'] as const

export interface User {
  id: string
  name: string
  email: string
  passwordHash: string
  createdAt: string
}

export type PublicUser = Omit<User, 'passwordHash'>

export interface Subscription {
  id: string
  userId: string
  name: string
  description?: string
  cost: number
  billingCycle: BillingCycle
  category: SubscriptionCategory
  nextRenewalDate: string
  status: SubscriptionStatus
  createdAt: string
  updatedAt: string
}

export interface CreateSubscriptionInput {
  name: string
  description?: string
  cost: number
  billingCycle: BillingCycle
  category: SubscriptionCategory
  nextRenewalDate: string
  status: SubscriptionStatus
}

export type UpdateSubscriptionInput = Partial<CreateSubscriptionInput>

export interface AuthenticatedUser {
  id: string
  email: string
  name: string
}

export interface AuthenticatedRequest<
  P = Request['params'],
  ResBody = unknown,
  ReqBody = unknown,
> extends Request<P, ResBody, ReqBody> {
  user?: AuthenticatedUser
}
