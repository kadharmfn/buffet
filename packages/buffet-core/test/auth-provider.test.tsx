// @vitest-environment jsdom

import { act, cleanup, renderHook, waitFor } from "@testing-library/react"
import { createElement, type ReactNode } from "react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { AuthProvider, useAuth, type AuthAdapter } from "../src/auth/auth-provider"

function createMemoryStorage() {
  const store = new Map<string, string>()
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value)
    },
    removeItem: (key: string) => {
      store.delete(key)
    },
    clear: () => {
      store.clear()
    },
  }
}

beforeEach(() => {
  vi.stubGlobal("localStorage", createMemoryStorage())
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it("uses mockAuthAdapter by default and persists the mock user in localStorage", async () => {
  const events: unknown[] = []
  const onAuthChange = (event: Event) => events.push((event as CustomEvent).detail)
  window.addEventListener("buffet:auth-change", onAuthChange)

  try {
    const wrapper = ({ children }: { children: ReactNode }) => createElement(AuthProvider, null, children)
    const { result } = renderHook(() => useAuth(), { wrapper })

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.user).toBeNull()
    expect(result.current.isAuthenticated).toBe(false)

    await act(async () => {
      await result.current.login("alice@example.com", "secret")
    })

    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.user?.email).toBe("alice@example.com")
    expect(localStorage.getItem("buffet:user")).toContain("alice@example.com")

    await act(async () => {
      await result.current.logout()
    })

    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.user).toBeNull()
    expect(localStorage.getItem("buffet:user")).toBeNull()
    expect(events).toEqual([
      { user: expect.objectContaining({ email: "alice@example.com" }), type: "login" },
      { user: null, type: "logout" },
    ])
  } finally {
    window.removeEventListener("buffet:auth-change", onAuthChange)
  }
})

it("delegates session, login, signup, and logout to a custom AuthAdapter", async () => {
  const customAdapter: AuthAdapter = {
    getSession: vi.fn().mockResolvedValue({ id: "u1", email: "init@example.com", name: "Init" }),
    login: vi.fn().mockResolvedValue({ id: "u2", email: "bob@example.com", name: "Bob" }),
    signup: vi.fn().mockResolvedValue({ id: "u3", email: "carol@example.com", name: "Carol" }),
    logout: vi.fn().mockResolvedValue(undefined),
  }

  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(AuthProvider, { adapter: customAdapter, children })

  const { result } = renderHook(() => useAuth(), { wrapper })

  await waitFor(() => expect(result.current.isLoading).toBe(false))
  expect(customAdapter.getSession).toHaveBeenCalledTimes(1)
  expect(result.current.user).toEqual({ id: "u1", email: "init@example.com", name: "Init" })
  expect(localStorage.getItem("buffet:user")).toBeNull()

  await act(async () => {
    await result.current.login("bob@example.com", "pw1")
  })
  expect(customAdapter.login).toHaveBeenCalledWith("bob@example.com", "pw1")
  expect(result.current.user).toEqual({ id: "u2", email: "bob@example.com", name: "Bob" })

  await act(async () => {
    await result.current.signup("carol@example.com", "pw2", "Carol")
  })
  expect(customAdapter.signup).toHaveBeenCalledWith("carol@example.com", "pw2", "Carol")
  expect(result.current.user).toEqual({ id: "u3", email: "carol@example.com", name: "Carol" })

  await act(async () => {
    await result.current.logout()
  })
  expect(customAdapter.logout).toHaveBeenCalledTimes(1)
  expect(result.current.user).toBeNull()
})
