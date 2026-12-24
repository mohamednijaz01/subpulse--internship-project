import type { Subscription } from '../types/subscription'
import { daysFromToday } from '../utils/format'

/**
 * Reference INR sample data (Module 02 now loads live per-user subscriptions from the backend API).
 */
export const mockSubscriptions: Subscription[] = [
  {
    id: 'sub-vercel-pro',
    name: 'Vercel Pro',
    cost: 1680,
    billingCycle: 'monthly',
    category: 'Hosting & Cloud',
    nextRenewalDate: daysFromToday(3),
    status: 'active',
    description: 'Client staging previews & production edge hosting',
  },
  {
    id: 'sub-chatgpt-plus',
    name: 'ChatGPT Plus',
    cost: 1999,
    billingCycle: 'monthly',
    category: 'AI Tools',
    nextRenewalDate: daysFromToday(12),
    status: 'active',
    description: 'Research, spec drafting & code review',
  },
  {
    id: 'sub-godaddy-domain',
    name: 'GoDaddy Domain (.in)',
    cost: 999,
    billingCycle: 'yearly',
    category: 'Hosting & Cloud',
    nextRenewalDate: daysFromToday(6),
    status: 'active',
    description: 'Primary studio portfolio domain renewal',
  },
  {
    id: 'sub-canva-pro',
    name: 'Canva Pro',
    cost: 500,
    billingCycle: 'monthly',
    category: 'Design',
    nextRenewalDate: daysFromToday(21),
    status: 'paused',
    description: 'Paused until next social pitch deck cycle',
  },
  {
    id: 'sub-notion-plus',
    name: 'Notion Plus',
    cost: 820,
    billingCycle: 'monthly',
    category: 'Productivity',
    nextRenewalDate: daysFromToday(18),
    status: 'active',
    description: 'Client portal, invoices & project roadmap',
  },
  {
    id: 'sub-github-copilot',
    name: 'GitHub Copilot',
    cost: 8400,
    billingCycle: 'yearly',
    category: 'AI Tools',
    nextRenewalDate: daysFromToday(44),
    status: 'active',
    description: 'Individual annual developer license',
  },
]
