"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

interface User {
  id: string
  email: string
  name: string
  avatar?: string
}

interface AuthContext {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  signup: (email: string, password: string, name: string) => Promise<void>
}

export const AuthContext = createContext<AuthContext | null>(null)

// The demo keeps its mock session here. A real app would use an httpOnly
// cookie from its auth provider instead: scripts can read localStorage.
const SESSION_KEY = "buffet:user"

function readUser(raw: string | null): User | null {
  if (!raw) return null
  try {
    const value = JSON.parse(raw)
    return value && typeof value.id === "string" && typeof value.email === "string" ? value : null
  } catch {
    return null
  }
}

/**
 * Unified authentication provider for all micro-apps
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check for existing session
    checkSession()
  }, [])

  // Keep every tab in step: signing in or out in one tab updates the others.
  // The browser fires "storage" in every other tab of this origin when the
  // stored session changes (never in the tab that changed it).
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== SESSION_KEY && event.key !== null) return // null: storage was cleared
      const next = readUser(event.newValue)
      setUser(next)
      window.dispatchEvent(
        new CustomEvent("buffet:auth-change", {
          detail: { user: next, type: next ? "login" : "logout", fromOtherTab: true },
        }),
      )
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [])

  const checkSession = async () => {
    try {
      // In production, this would check with your auth provider
      setUser(readUser(window.localStorage.getItem(SESSION_KEY)))
    } catch (error) {
      console.error("Session check failed:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const login = async (email: string, password: string) => {
    setIsLoading(true)
    try {
      // Mock login - replace with real auth
      const mockUser: User = {
        id: "1",
        email,
        name: email.split("@")[0],
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
      }

      setUser(mockUser)
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(mockUser))

      // Broadcast to other micro-apps
      window.dispatchEvent(
        new CustomEvent("buffet:auth-change", {
          detail: { user: mockUser, type: "login" },
        }),
      )
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    setUser(null)
    window.localStorage.removeItem(SESSION_KEY)

    window.dispatchEvent(
      new CustomEvent("buffet:auth-change", {
        detail: { user: null, type: "logout" },
      }),
    )
  }

  const signup = async (email: string, password: string, name: string) => {
    setIsLoading(true)
    try {
      // Mock signup - replace with real auth
      const mockUser: User = {
        id: Date.now().toString(),
        email,
        name,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
      }

      setUser(mockUser)
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(mockUser))

      window.dispatchEvent(
        new CustomEvent("buffet:auth-change", {
          detail: { user: mockUser, type: "signup" },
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
