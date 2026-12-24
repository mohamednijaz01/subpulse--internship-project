import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-6xl items-center justify-center px-4">
        <div className="w-full max-w-sm rounded-sm border border-rule bg-surface p-6">
          <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] text-stone uppercase">
            <span>SubPulse Auth</span>
            <span>Verifying</span>
          </div>
          <div className="mt-4 h-[2px] w-full overflow-hidden bg-rule">
            <div className="h-full w-1/3 animate-pulse bg-ink" />
          </div>
          <p className="mt-3 text-xs text-stone">
            Checking your session with the API server…
          </p>
        </div>
      </main>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <>{children}</>
}
