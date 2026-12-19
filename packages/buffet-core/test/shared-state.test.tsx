// @vitest-environment jsdom

import { act, cleanup, renderHook } from "@testing-library/react"
import { createElement, type ReactNode } from "react"
import { afterEach, expect, it, vi } from "vitest"
import { SharedStateProvider, useSharedState } from "../src/state/shared-state"
import { createSharedStateStore } from "../src/state/shared-state-store"

afterEach(cleanup)

function wrapper({ children }: { children: ReactNode }) {
  return createElement(SharedStateProvider, { children })
}

it("reads and updates shared state and broadcasts the changed key and value", () => {
  const changes: unknown[] = []
  const onChange = (event: Event) => changes.push((event as CustomEvent).detail)

  window.addEventListener("buffet:state-change", onChange)
  try {
    const { result } = renderHook(() => useSharedState<string>("theme"), { wrapper })

    expect(result.current[0]).toBeUndefined()
    expect(changes).toEqual([])

    act(() => result.current[1]("dark"))

    expect(result.current[0]).toBe("dark")
    expect(changes).toEqual([{ key: "theme", value: "dark" }])
  } finally {
    window.removeEventListener("buffet:state-change", onChange)
  }
})

it("notifies only subscribers of the changed key in the store", () => {
  const store = createSharedStateStore({ a: 1, b: 2 })
  const onA = vi.fn()
  const onB = vi.fn()

  const unsubA = store.subscribe("a", onA)
  store.subscribe("b", onB)

  expect(store.get<number>("a")).toBe(1)
  store.set("a", 10)
  expect(store.get<number>("a")).toBe(10)
  expect(onA).toHaveBeenCalledTimes(1)
  expect(onB).not.toHaveBeenCalled()

  unsubA()
  store.set("a", 20)
  expect(onA).toHaveBeenCalledTimes(1)
})

it("does not re-render useSharedState subscribers of unrelated keys", () => {
  let themeRenders = 0
  let countRenders = 0

  const { result: themeResult } = renderHook(
    () => {
      themeRenders++
      return useSharedState<string>("theme")
    },
    { wrapper },
  )

  const sharedWrapper = ({ children }: { children: ReactNode }) => children
  void sharedWrapper

  // Mount both hooks under the same SharedStateProvider
  const store = createSharedStateStore()
  const providerWrapper = ({ children }: { children: ReactNode }) =>
    createElement(SharedStateProvider, { store, children })

  themeRenders = 0
  countRenders = 0
  const a = renderHook(
    () => {
      themeRenders++
      return useSharedState<string>("theme")
    },
    { wrapper: providerWrapper },
  )
  const b = renderHook(
    () => {
      countRenders++
      return useSharedState<number>("count")
    },
    { wrapper: providerWrapper },
  )

  expect(themeRenders).toBe(1)
  expect(countRenders).toBe(1)

  act(() => a.result.current[1]("dark"))
  expect(themeRenders).toBe(2)
  expect(countRenders).toBe(1)
  expect(b.result.current[0]).toBeUndefined()
  void themeResult
})
