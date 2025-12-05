import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { authApi } from '../lib/api'
import type { User } from '../types'

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, displayName: string) => Promise<void>
  logout: () => void
  isAdmin: boolean
  isUser: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('accessToken')
      if (token) {
        try {
          const { user } = await authApi.me()
          setUser(user)
        } catch {
          authApi.logout()
        }
      }
      setLoading(false)
    }
    checkAuth()
  }, [])

  const login = async (email: string, password: string) => {
    const { user } = await authApi.login({ email, password })
    setUser(user)
  }

  const register = async (email: string, password: string, displayName: string) => {
    await authApi.register({ email, password, displayName })
    // Après inscription, on connecte automatiquement
    await login(email, password)
  }

  const logout = () => {
    authApi.logout()
    setUser(null)
  }

  const isAdmin = user?.role === 'ADMIN'
  const isUser = user?.role === 'USER' || isAdmin

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isAdmin, isUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

