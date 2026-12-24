import { randomUUID } from 'node:crypto'
import type {
  CreateSubscriptionInput,
  PublicUser,
  Subscription,
  UpdateSubscriptionInput,
  User,
} from '../types/index.js'

/**
 * In-memory repository layer for Module 02.
 * Module 03 can replace these function bodies with PostgreSQL / MongoDB / Supabase
 * queries without changing routes, middleware, or controllers.
 */
const usersById = new Map<string, User>()
const userIdByEmail = new Map<string, string>()
const subscriptionsById = new Map<string, Subscription>()

function daysFromToday(offsetDays: number): string {
  const date = new Date()
  date.setUTCHours(0, 0, 0, 0)
  date.setUTCDate(date.getUTCDate() + offsetDays)
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  const day = String(date.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function buildStarterSubscriptions(): CreateSubscriptionInput[] {
  return [
    {
      name: 'Vercel Pro',
      cost: 1680,
      billingCycle: 'monthly',
      category: 'Hosting & Cloud',
      nextRenewalDate: daysFromToday(3),
      status: 'active',
      description: 'Client staging previews & production edge hosting',
    },
    {
      name: 'ChatGPT Plus',
      cost: 1999,
      billingCycle: 'monthly',
      category: 'AI Tools',
      nextRenewalDate: daysFromToday(12),
      status: 'active',
      description: 'Research, spec drafting & code review',
    },
    {
      name: 'GoDaddy Domain (.in)',
      cost: 999,
      billingCycle: 'yearly',
      category: 'Hosting & Cloud',
      nextRenewalDate: daysFromToday(6),
      status: 'active',
      description: 'Primary studio portfolio domain renewal',
    },
    {
      name: 'Canva Pro',
      cost: 500,
      billingCycle: 'monthly',
      category: 'Design',
      nextRenewalDate: daysFromToday(21),
      status: 'paused',
      description: 'Paused until next social pitch deck cycle',
    },
    {
      name: 'Notion Plus',
      cost: 820,
      billingCycle: 'monthly',
      category: 'Productivity',
      nextRenewalDate: daysFromToday(18),
      status: 'active',
      description: 'Client portal, invoices & project roadmap',
    },
    {
      name: 'GitHub Copilot',
      cost: 8400,
      billingCycle: 'yearly',
      category: 'AI Tools',
      nextRenewalDate: daysFromToday(44),
      status: 'active',
      description: 'Individual annual developer license',
    },
  ]
}

export function toPublicUser(user: User): PublicUser {
  const { passwordHash: _ignored, ...publicUser } = user
  return publicUser
}

export function findUserByEmail(email: string): User | undefined {
  const normalized = email.trim().toLowerCase()
  const id = userIdByEmail.get(normalized)
  return id ? usersById.get(id) : undefined
}

export function findUserById(id: string): User | undefined {
  return usersById.get(id)
}

export function createUser(input: {
  name: string
  email: string
  passwordHash: string
  seedSubscriptions?: boolean
}): User {
  const normalizedEmail = input.email.trim().toLowerCase()
  const user: User = {
    id: `usr_${randomUUID()}`,
    name: input.name.trim(),
    email: normalizedEmail,
    passwordHash: input.passwordHash,
    createdAt: new Date().toISOString(),
  }

  usersById.set(user.id, user)
  userIdByEmail.set(normalizedEmail, user.id)

  if (input.seedSubscriptions) {
    const starterEntries = buildStarterSubscriptions()
    for (const entry of starterEntries) {
      createSubscription(user.id, entry)
    }
  }

  return user
}

export function getSubscriptionsByUser(userId: string): Subscription[] {
  const results: Subscription[] = []
  for (const subscription of subscriptionsById.values()) {
    if (subscription.userId === userId) {
      results.push(subscription)
    }
  }
  return results.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function getSubscriptionById(
  id: string,
  userId: string,
): Subscription | undefined {
  const subscription = subscriptionsById.get(id)
  if (!subscription || subscription.userId !== userId) {
    return undefined
  }
  return subscription
}

export function createSubscription(
  userId: string,
  input: CreateSubscriptionInput,
): Subscription {
  const now = new Date().toISOString()
  const subscription: Subscription = {
    id: `sub_${randomUUID()}`,
    userId,
    name: input.name.trim(),
    description: input.description?.trim() || undefined,
    cost: Math.round(input.cost * 100) / 100,
    billingCycle: input.billingCycle,
    category: input.category,
    nextRenewalDate: input.nextRenewalDate,
    status: input.status,
    createdAt: now,
    updatedAt: now,
  }

  subscriptionsById.set(subscription.id, subscription)
  return subscription
}

export function updateSubscription(
  id: string,
  userId: string,
  patch: UpdateSubscriptionInput,
): Subscription | undefined {
  const existing = getSubscriptionById(id, userId)
  if (!existing) return undefined

  const updated: Subscription = {
    ...existing,
    ...(patch.name !== undefined ? { name: patch.name.trim() } : {}),
    ...(patch.description !== undefined
      ? { description: patch.description.trim() || undefined }
      : {}),
    ...(patch.cost !== undefined
      ? { cost: Math.round(patch.cost * 100) / 100 }
      : {}),
    ...(patch.billingCycle !== undefined
      ? { billingCycle: patch.billingCycle }
      : {}),
    ...(patch.category !== undefined ? { category: patch.category } : {}),
    ...(patch.nextRenewalDate !== undefined
      ? { nextRenewalDate: patch.nextRenewalDate }
      : {}),
    ...(patch.status !== undefined ? { status: patch.status } : {}),
    updatedAt: new Date().toISOString(),
  }

  subscriptionsById.set(id, updated)
  return updated
}

export function deleteSubscription(id: string, userId: string): boolean {
  const existing = getSubscriptionById(id, userId)
  if (!existing) return false
  return subscriptionsById.delete(id)
}
