import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  apiRequest,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from '../lib/api'
import type { AuthResponseData, PublicUser } from '../types/subscription'

interface AuthContextValue {
  user: PublicUser | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<PublicUser>
  register: (
    name: string,
    email: string,
    password: string,
  ) => Promise<PublicUser>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => getStoredToken())
  const [user, setUser] = useState<PublicUser | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(() =>
    Boolean(getStoredToken()),
  )

  useEffect(() => {
    const initialToken = getStoredToken()
    if (!initialToken) {
      return
    }

    let cancelled = false

    async function verifySession() {
      try {
        const data = await apiRequest<{ user: PublicUser }>('/api/auth/me', {
          token: initialToken,
        })
        if (!cancelled) {
          setUser(data.user)
          setToken(initialToken)
        }
      } catch {
        if (!cancelled) {
          clearStoredToken()
          setUser(null)
          setToken(null)
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    void verifySession()
    return () => {
      cancelled = true
    }
  }, [])

  const applySession = useCallback((data: AuthResponseData) => {
    setStoredToken(data.token)
    setToken(data.token)
    setUser(data.user)
    return data.user
  }, [])

  const login = useCallback(
    async (email: string, password: string): Promise<PublicUser> => {
      const data = await apiRequest<AuthResponseData>('/api/auth/login', {
        method: 'POST',
        body: { email, password },
        token: null,
      })
      return applySession(data)
    },
    [applySession],
  )

  const register = useCallback(
    async (
      name: string,
      email: string,
      password: string,
    ): Promise<PublicUser> => {
      const data = await apiRequest<AuthResponseData>('/api/auth/register', {
        method: 'POST',
        body: { name, email, password },
        token: null,
      })
      return applySession(data)
    },
    [applySession],
  )

  const logout = useCallback(() => {
    clearStoredToken()
    setToken(null)
    setUser(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      isLoading,
      login,
      register,
      logout,
    }),
    [user, token, isLoading, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// oxlint-disable-next-line react/only-export-components
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
