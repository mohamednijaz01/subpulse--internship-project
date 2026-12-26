import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import { SubscriptionProvider } from './context/SubscriptionContext'
import { AddSubscription } from './pages/AddSubscription'
import { Dashboard } from './pages/Dashboard'
import { Login } from './pages/Login'

export function App() {
  return (
    <AuthProvider>
      <SubscriptionProvider>
        <BrowserRouter>
          <div className="flex min-h-screen flex-col bg-paper text-ink">
            <Navbar />
            <div className="flex-1">
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/add"
                  element={
                    <ProtectedRoute>
                      <AddSubscription />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
            <footer className="mt-16 border-t border-rule bg-paper">
              <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 py-6 font-mono text-[10px] tracking-[0.12em] text-stone uppercase sm:flex-row sm:items-center sm:px-6 lg:px-8">
                <span>SubPulse · Subscription &amp; Renewal Ledger</span>
                <span className="tabular-nums">
                  Module 03 · INR (₹) · PostgreSQL &amp; JWT Auth
                </span>
              </div>
            </footer>
          </div>
        </BrowserRouter>
      </SubscriptionProvider>
    </AuthProvider>
  )
}

export default App
