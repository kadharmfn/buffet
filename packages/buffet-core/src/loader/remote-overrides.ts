const OVERRIDE_PARAM_PREFIX = "buffet-remote:"
const OVERRIDE_STORAGE_PREFIX = "buffet:override:"

function isValidOverrideUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw)
    return parsed.protocol === "http:" || parsed.protocol === "https:"
  } catch {
    return false
  }
}

/**
 * Resolve an active local override URL for `name` from the URL query string
 * (`?buffet-remote:<name>=<url>`) or `sessionStorage`.
 * Returns `null` unless `allowOverrides` is explicitly `true`.
 */
export function resolveRemoteOverride(name: string, allowOverrides = false): string | null {
  if (!allowOverrides || typeof window === "undefined") {
    return null
  }

  const storageKey = `${OVERRIDE_STORAGE_PREFIX}${name}`
  const paramKey = `${OVERRIDE_PARAM_PREFIX}${name}`
  const params = new URLSearchParams(window.location.search)

  if (params.has(paramKey)) {
    const raw = params.get(paramKey)?.trim() ?? ""
    if (!raw || raw === "clear") {
      try {
        window.sessionStorage.removeItem(storageKey)
      } catch {
        // Ignore storage errors in restricted environments
      }
      return null
    }
    if (isValidOverrideUrl(raw)) {
      try {
        window.sessionStorage.setItem(storageKey, raw)
      } catch {
        // Ignore storage errors in restricted environments
      }
      return raw
    }
  }

  try {
    const stored = window.sessionStorage.getItem(storageKey)
    if (stored && isValidOverrideUrl(stored)) {
      return stored
    }
  } catch {
    // Ignore storage errors in restricted environments
  }

  return null
}

/**
 * Clear a persisted remote override from `sessionStorage` and the current URL.
 */
export function clearRemoteOverride(name: string): void {
  if (typeof window === "undefined") return

  try {
    window.sessionStorage.removeItem(`${OVERRIDE_STORAGE_PREFIX}${name}`)
  } catch {
    // Ignore storage errors
  }

  const paramKey = `${OVERRIDE_PARAM_PREFIX}${name}`
  const url = new URL(window.location.href)
  if (url.searchParams.has(paramKey)) {
    url.searchParams.delete(paramKey)
    window.history.replaceState(null, "", url.toString())
  }
}
