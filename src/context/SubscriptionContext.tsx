import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { mockSubscriptions } from '../data/mockSubscriptions'
import type {
  NewSubscriptionInput,
  Subscription,
} from '../types/subscription'

interface SubscriptionContextValue {
  subscriptions: Subscription[]
  addSubscription: (input: NewSubscriptionInput) => Subscription
  togglePauseSubscription: (id: string) => void
  deleteSubscription: (id: string) => void
}

const SubscriptionContext = createContext<SubscriptionContextValue | undefined>(
  undefined,
)

function generateId(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 24)
  const suffix = Math.random().toString(36).slice(2, 7)
  return `sub-${slug || 'entry'}-${suffix}`
}

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  // Module 01 holds ledger entries in memory; Modules 02/03 will hydrate via REST API.
  const [subscriptions, setSubscriptions] =
    useState<Subscription[]>(mockSubscriptions)

  const addSubscription = useCallback(
    (input: NewSubscriptionInput): Subscription => {
      const nextEntry: Subscription = {
        ...input,
        id: generateId(input.name),
        name: input.name.trim(),
        notes: input.notes?.trim() || undefined,
      }
      // Future API hook: POST /api/subscriptions
      setSubscriptions((prev) => [nextEntry, ...prev])
      return nextEntry
    },
    [],
  )

  const togglePauseSubscription = useCallback((id: string) => {
    // Future API hook: PATCH /api/subscriptions/:id
    setSubscriptions((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item
        const nextStatus = item.status === 'active' ? 'paused' : 'active'
        return { ...item, status: nextStatus }
      }),
    )
  }, [])

  const deleteSubscription = useCallback((id: string) => {
    // Future API hook: DELETE /api/subscriptions/:id
    setSubscriptions((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const value = useMemo<SubscriptionContextValue>(
    () => ({
      subscriptions,
      addSubscription,
      togglePauseSubscription,
      deleteSubscription,
    }),
    [subscriptions, addSubscription, togglePauseSubscription, deleteSubscription],
  )

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  )
}

// oxlint-disable-next-line react/only-export-components
export function useSubscriptions(): SubscriptionContextValue {
  const context = useContext(SubscriptionContext)
  if (!context) {
    throw new Error(
      'useSubscriptions must be used within a SubscriptionProvider',
    )
  }
  return context
}
