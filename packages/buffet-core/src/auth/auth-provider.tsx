"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

export interface User {
  id: string
  email: string
  name: string
  avatar?: string
}

export type AuthUser = User

export interface AuthAdapter {
  getSession(): Promise<User | null>
  login(email: string, password: string): Promise<User>
  signup(email: string, password: string, name: string): Promise<User>
  logout(): Promise<void>
}

export interface AuthProviderProps {
  children: ReactNode
  adapter?: AuthAdapter
}

interface AuthContextValue {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  signup: (email: string, password: string, name: string) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

const STORAGE_KEY = "buffet:user"

/**
 * Default localStorage-backed mock adapter used by the demo.
 */
export const mockAuthAdapter: AuthAdapter = {
  async getSession() {
    const storedUser = localStorage.getItem(STORAGE_KEY)
    return storedUser ? (JSON.parse(storedUser) as User) : null
  },

  async login(email: string, _password: string) {
    const mockUser: User = {
      id: "1",
      email,
      name: email.split("@")[0],
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mockUser))
    return mockUser
  },

  async signup(email: string, _password: string, name: string) {
    const mockUser: User = {
      id: Date.now().toString(),
      email,
      name,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mockUser))
    return mockUser
  },

  async logout() {
    localStorage.removeItem(STORAGE_KEY)
  },
}

/**
 * Unified authentication provider for all micro-apps
 */
export function AuthProvider({ children, adapter = mockAuthAdapter }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true

    const checkSession = async () => {
      try {
        const sessionUser = await adapter.getSession()
        if (active) {
          setUser(sessionUser)
        }
      } catch (error) {
        console.error("Session check failed:", error)
        if (active) {
          setUser(null)
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    checkSession()

    return () => {
      active = false
    }
  }, [adapter])

  const login = async (email: string, password: string) => {
    setIsLoading(true)
    try {
      const nextUser = await adapter.login(email, password)
      setUser(nextUser)

      // Broadcast to other micro-apps
      window.dispatchEvent(
        new CustomEvent("buffet:auth-change", {
          detail: { user: nextUser, type: "login" },
        }),
      )
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    setIsLoading(true)
    try {
      await adapter.logout()
      setUser(null)

      window.dispatchEvent(
        new CustomEvent("buffet:auth-change", {
          detail: { user: null, type: "logout" },
        }),
      )
    } finally {
      setIsLoading(false)
    }
  }

  const signup = async (email: string, password: string, name: string) => {
    setIsLoading(true)
    try {
      const nextUser = await adapter.signup(email, password, name)
      setUser(nextUser)

      window.dispatchEvent(
        new CustomEvent("buffet:auth-change", {
          detail: { user: nextUser, type: "signup" },
        }),
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        signup,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

/**
 * Hook to access authentication state
 */
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }

  return context
}
