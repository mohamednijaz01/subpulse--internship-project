import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { ApiError, apiRequest } from '../lib/api'
import type {
  NewSubscriptionInput,
  Subscription,
} from '../types/subscription'
import { useAuth } from './AuthContext'

interface SubscriptionContextValue {
  subscriptions: Subscription[]
  isLoading: boolean
  error: string | null
  pendingIds: string[]
  clearError: () => void
  refreshSubscriptions: () => Promise<void>
  addSubscription: (input: NewSubscriptionInput) => Promise<Subscription>
  togglePauseSubscription: (id: string) => Promise<void>
  deleteSubscription: (id: string) => Promise<void>
}

const SubscriptionContext = createContext<SubscriptionContextValue | undefined>(
  undefined,
)

function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof ApiError) return err.message
  if (err instanceof Error && err.message) return err.message
  return fallback
}

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, token, isLoading: authLoading } = useAuth()
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pendingIds, setPendingIds] = useState<string[]>([])

  const clearError = useCallback(() => setError(null), [])

  const setPending = useCallback((id: string, active: boolean) => {
    setPendingIds((prev) => {
      if (active) {
        return prev.includes(id) ? prev : [...prev, id]
      }
      return prev.filter((item) => item !== id)
    })
  }, [])

  const refreshSubscriptions = useCallback(async () => {
    if (!token) {
      setSubscriptions([])
      setError(null)
      return
    }

    setIsLoading(true)
    setError(null)
    try {
      const data = await apiRequest<{ subscriptions: Subscription[] }>(
        '/api/subscriptions',
        { token },
      )
      setSubscriptions(data.subscriptions)
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load subscriptions.'))
    } finally {
      setIsLoading(false)
    }
  }, [token])

  useEffect(() => {
    if (authLoading || !isAuthenticated || !token) {
      return
    }

    let cancelled = false

    async function loadSubscriptions() {
      try {
        const data = await apiRequest<{ subscriptions: Subscription[] }>(
          '/api/subscriptions',
          { token },
        )
        if (!cancelled) {
          setSubscriptions(data.subscriptions)
          setError(null)
        }
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err, 'Failed to load subscriptions.'))
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    void loadSubscriptions()
    return () => {
      cancelled = true
    }
  }, [authLoading, isAuthenticated, token])

  const addSubscription = useCallback(
    async (input: NewSubscriptionInput): Promise<Subscription> => {
      setError(null)
      const data = await apiRequest<{ subscription: Subscription }>(
        '/api/subscriptions',
        {
          method: 'POST',
          body: {
            ...input,
            name: input.name.trim(),
            description: input.description?.trim() || undefined,
          },
          token,
        },
      )
      setSubscriptions((prev) => [data.subscription, ...prev])
      return data.subscription
    },
    [token],
  )

  const togglePauseSubscription = useCallback(
    async (id: string) => {
      const target = subscriptions.find((item) => item.id === id)
      if (!target) return

      const nextStatus = target.status === 'active' ? 'paused' : 'active'
      setPending(id, true)
      setError(null)

      try {
        const data = await apiRequest<{ subscription: Subscription }>(
          `/api/subscriptions/${encodeURIComponent(id)}`,
          {
            method: 'PATCH',
            body: { status: nextStatus },
            token,
          },
        )
        setSubscriptions((prev) =>
          prev.map((item) => (item.id === id ? data.subscription : item)),
        )
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to update subscription status.'))
      } finally {
        setPending(id, false)
      }
    },
    [subscriptions, setPending, token],
  )

  const deleteSubscription = useCallback(
    async (id: string) => {
      setPending(id, true)
      setError(null)

      try {
        await apiRequest<{ id: string; deleted: boolean }>(
          `/api/subscriptions/${encodeURIComponent(id)}`,
          {
            method: 'DELETE',
            token,
          },
        )
        setSubscriptions((prev) => prev.filter((item) => item.id !== id))
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to delete subscription.'))
      } finally {
        setPending(id, false)
      }
    },
    [setPending, token],
  )

  const value = useMemo<SubscriptionContextValue>(
    () => ({
      subscriptions: isAuthenticated ? subscriptions : [],
      isLoading: isAuthenticated ? isLoading : false,
      error: isAuthenticated ? error : null,
      pendingIds: isAuthenticated ? pendingIds : [],
      clearError,
      refreshSubscriptions,
      addSubscription,
      togglePauseSubscription,
      deleteSubscription,
    }),
    [
      isAuthenticated,
      subscriptions,
      isLoading,
      error,
      pendingIds,
      clearError,
      refreshSubscriptions,
      addSubscription,
      togglePauseSubscription,
      deleteSubscription,
    ],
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
