/**
 * Framework-neutral key-value store for shared state across micro-apps.
 */

export interface SharedStateStore {
  get<T = any>(key: string): T | undefined
  set<T = any>(key: string, value: T): void
  subscribe(key: string, listener: () => void): () => void
}

export function createSharedStateStore(initialState: Record<string, any> = {}): SharedStateStore {
  const state: Record<string, any> = { ...initialState }
  const listeners = new Map<string, Set<() => void>>()

  return {
    get(key) {
      return state[key]
    },
    set(key, value) {
      const changed = !Object.is(state[key], value)
      state[key] = value

      if (changed) {
        const keyListeners = listeners.get(key)
        if (keyListeners) {
          for (const listener of [...keyListeners]) {
            listener()
          }
        }
      }

      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("buffet:state-change", {
            detail: { key, value },
          }),
        )
      }
    },
    subscribe(key, listener) {
      let keyListeners = listeners.get(key)
      if (!keyListeners) {
        keyListeners = new Set()
        listeners.set(key, keyListeners)
      }
      keyListeners.add(listener)
      return () => {
        keyListeners.delete(listener)
        if (keyListeners.size === 0) {
          listeners.delete(key)
        }
      }
    },
  }
}
