"use client"

import { act, render, type RenderResult } from "@testing-library/react"
import { createElement, isValidElement, useState, type ComponentType, type ReactElement, type ReactNode } from "react"
import { AuthContext } from "../auth/auth-provider"
import { RouterContext } from "../router/buffet-router"
import { RemoteRouteProvider } from "../router/remote-route"
import { SharedStateContext } from "../state/shared-state"

export interface TestUser {
  id: string
  email: string
  name: string
  avatar?: string
}

export interface NavigationRecord {
  type: "push" | "replace" | "back"
  path?: string
}

export interface RenderRemoteOptions {
  user?: TestUser | null
  state?: Record<string, any>
  path?: string
  basePath?: string
}

export interface RenderRemoteResult extends RenderResult {
  navigations: NavigationRecord[]
  setState: (key: string, value: any) => void
  signOut: () => void
  setPath: (path: string) => void
}

/**
 * Render a remote component or element in isolation with the same providers
 * the host supplies (auth, shared state, router, and optional remote route),
 * without needing Next.js or a running host.
 */
export function renderRemote(
  componentOrElement: ComponentType<any> | ReactElement,
  options: RenderRemoteOptions = {},
): RenderRemoteResult {
  const navigations: NavigationRecord[] = []
  let setStateRef: ((key: string, value: any) => void) | null = null
  let signOutRef: (() => void) | null = null
  let setPathRef: ((path: string) => void) | null = null

  function TestHost({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<TestUser | null>(options.user ?? null)
    const [state, setStateMap] = useState<Record<string, any>>(() => ({ ...(options.state ?? {}) }))
    const [pathname, setPathname] = useState<string>(options.path ?? "/")

    const setState = (key: string, value: any) => {
      setStateMap((prev) => ({ ...prev, [key]: value }))
    }

    const logout = async () => {
      setUser(null)
    }

    setStateRef = setState
    signOutRef = () => setUser(null)
    setPathRef = setPathname

    const routerValue = {
      pathname,
      push: (path: string) => {
        navigations.push({ type: "push", path })
        setPathname(path)
      },
      replace: (path: string) => {
        navigations.push({ type: "replace", path })
        setPathname(path)
      },
      back: () => {
        navigations.push({ type: "back" })
      },
    }

    const authValue = {
      user,
      isAuthenticated: !!user,
      isLoading: false,
      login: async (email: string) => {
        setUser({ id: "1", email, name: email.split("@")[0] })
      },
      logout,
      signup: async (email: string, _password: string, name: string) => {
        setUser({ id: "1", email, name })
      },
    }

    const content = options.basePath ? (
      <RemoteRouteProvider basePath={options.basePath}>{children}</RemoteRouteProvider>
    ) : (
      children
    )

    return (
      <AuthContext.Provider value={authValue}>
        <SharedStateContext.Provider value={{ state, setState }}>
          <RouterContext.Provider value={routerValue}>{content}</RouterContext.Provider>
        </SharedStateContext.Provider>
      </AuthContext.Provider>
    )
  }

  const element = isValidElement(componentOrElement)
    ? componentOrElement
    : createElement(componentOrElement as ComponentType<any>)

  const result = render(<TestHost>{element}</TestHost>)

  return {
    ...result,
    navigations,
    setState: (key: string, value: any) => {
      act(() => {
        setStateRef?.(key, value)
      })
    },
    signOut: () => {
      act(() => {
        signOutRef?.()
      })
    },
    setPath: (path: string) => {
      act(() => {
        setPathRef?.(path)
      })
    },
  }
}
