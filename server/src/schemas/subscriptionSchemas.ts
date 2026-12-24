import { z } from 'zod'
import {
  BILLING_CYCLES,
  SUBSCRIPTION_CATEGORIES,
  SUBSCRIPTION_STATUSES,
} from '../types/index.js'

function isValidCalendarDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

const subscriptionBaseSchema = z.object({
  name: z
    .string({ required_error: 'Subscription name is required.' })
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .max(80, 'Name must be at most 80 characters.'),
  description: z
    .string()
    .trim()
    .max(200, 'Description must be at most 200 characters.')
    .optional(),
  cost: z
    .number({
      required_error: 'Cost is required.',
      invalid_type_error: 'Cost must be a valid number.',
    })
    .finite('Cost must be a finite number.')
    .positive('Cost must be greater than ₹0.')
    .max(10_000_000, 'Cost must be less than ₹1,00,00,000.'),
  billingCycle: z.enum(BILLING_CYCLES, {
    errorMap: () => ({ message: 'Billing cycle must be monthly or yearly.' }),
  }),
  category: z.enum(SUBSCRIPTION_CATEGORIES, {
    errorMap: () => ({ message: 'Choose a valid subscription category.' }),
  }),
  nextRenewalDate: z
    .string({ required_error: 'Next renewal date is required.' })
    .trim()
    .refine(isValidCalendarDate, {
      message: 'Next renewal date must be a valid date in YYYY-MM-DD format.',
    }),
  status: z.enum(SUBSCRIPTION_STATUSES, {
    errorMap: () => ({
      message: 'Status must be active, paused, or cancelled.',
    }),
  }),
})

export const createSubscriptionSchema = subscriptionBaseSchema.extend({
  status: subscriptionBaseSchema.shape.status.default('active'),
})

export const updateSubscriptionSchema = subscriptionBaseSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update.',
  })
