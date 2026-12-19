"use client"

import { createContext, useCallback, useContext, useState, useSyncExternalStore, type ReactNode } from "react"
import { createSharedStateStore, type SharedStateStore } from "./shared-state-store"

const SharedStateContext = createContext<SharedStateStore | null>(null)

/**
 * Provider for shared state across micro-apps
 */
export function SharedStateProvider({
  children,
  store: externalStore,
}: {
  children: ReactNode
  store?: SharedStateStore
}) {
  const [internalStore] = useState(() => externalStore ?? createSharedStateStore())

  return <SharedStateContext.Provider value={externalStore ?? internalStore}>{children}</SharedStateContext.Provider>
}

/**
 * Hook to access shared state across micro-apps
 */
export function useSharedState<T = any>(key: string): [T | undefined, (value: T) => void] {
  const store = useContext(SharedStateContext)

  if (!store) {
    throw new Error("useSharedState must be used within SharedStateProvider")
  }

  const subscribe = useCallback((onStoreChange: () => void) => store.subscribe(key, onStoreChange), [store, key])
  const getSnapshot = useCallback(() => store.get<T>(key), [store, key])
  const value = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  const setValue = useCallback((nextValue: T) => store.set(key, nextValue), [store, key])

  return [value, setValue]
}
