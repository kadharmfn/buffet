// @vitest-environment jsdom

import { act, cleanup, renderHook, waitFor } from "@testing-library/react"
import { createElement, type ReactNode } from "react"
import { afterEach, beforeEach, expect, it } from "vitest"
import { AuthProvider, useAuth } from "../src/auth/auth-provider"

const ada = { id: "1", email: "ada@example.com", name: "Ada" }

beforeEach(() => window.localStorage.clear())
afterEach(cleanup)

function wrapper({ children }: { children: ReactNode }) {
  return createElement(AuthProvider, null, children)
}

// What the browser does in this tab when another tab changes the session.
function otherTab(newValue: string | null) {
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: "buffet:user", newValue }))
  })
}

it("restores the session stored by an earlier visit", async () => {
  window.localStorage.setItem("buffet:user", JSON.stringify(ada))
  const { result } = renderHook(() => useAuth(), { wrapper })
  await waitFor(() => expect(result.current.isLoading).toBe(false))
  expect(result.current.user).toEqual(ada)
})

it("signs out when another tab signs out, and announces it", async () => {
  window.localStorage.setItem("buffet:user", JSON.stringify(ada))
  const { result } = renderHook(() => useAuth(), { wrapper })
  await waitFor(() => expect(result.current.isAuthenticated).toBe(true))

  const events: unknown[] = []
  const listen = (event: Event) => events.push((event as CustomEvent).detail)
  window.addEventListener("buffet:auth-change", listen)
  otherTab(null)
  window.removeEventListener("buffet:auth-change", listen)

  expect(result.current.isAuthenticated).toBe(false)
  expect(events).toEqual([{ user: null, type: "logout", fromOtherTab: true }])
})

it("signs in when another tab signs in", async () => {
  const { result } = renderHook(() => useAuth(), { wrapper })
  await waitFor(() => expect(result.current.isLoading).toBe(false))
  otherTab(JSON.stringify(ada))
  expect(result.current.user).toEqual(ada)
})

it("ignores other keys and unusable stored values", async () => {
  window.localStorage.setItem("buffet:user", JSON.stringify(ada))
  const { result } = renderHook(() => useAuth(), { wrapper })
  await waitFor(() => expect(result.current.isAuthenticated).toBe(true))
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: "buffet:theme", newValue: "dark" }))
  })
  expect(result.current.user).toEqual(ada)
  otherTab("{not json")
  expect(result.current.user).toBeNull()
})
