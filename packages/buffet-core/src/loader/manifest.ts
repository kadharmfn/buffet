import { RemoteLoadError, reportRemoteError } from "../monitoring/remote-errors"
import type { RemoteAppConfig, RemoteManifest } from "../types"

const manifestCache = new Map<string, Promise<RemoteManifest>>()

/** Clear cached runtime manifests (intended for tests). */
export function clearManifestCache(): void {
  manifestCache.clear()
}

/**
 * Fetch and session-cache a runtime remote manifest JSON file.
 * On failure, reports the error via `reportRemoteError` and resolves to `{}`
 * so the static `buffet.config.ts` values remain as the fallback.
 */
export function loadManifest(manifestUrl: string): Promise<RemoteManifest> {
  const cached = manifestCache.get(manifestUrl)
  if (cached) return cached

  const pending = (async (): Promise<RemoteManifest> => {
    try {
      const response = await fetch(manifestUrl)
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }
      const data: unknown = await response.json()
      if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw new Error("Manifest must be a JSON object")
      }
      return data as RemoteManifest
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error)
      reportRemoteError(
        "manifest",
        new RemoteLoadError("manifest", `Failed to load remote manifest from ${manifestUrl}: ${reason}`),
      )
      return {}
    }
  })()

  manifestCache.set(manifestUrl, pending)
  return pending
}

/**
 * Merge runtime manifest overrides (`url`, `module`, `styles`) over a remote's
 * static config, falling back to `config` if the manifest or entry is absent.
 */
export async function resolveRemoteConfig(config: RemoteAppConfig, manifestUrl?: string): Promise<RemoteAppConfig> {
  if (!manifestUrl) return config
  const manifest = await loadManifest(manifestUrl)
  const entry = manifest[config.name]
  if (!entry || typeof entry !== "object") return config

  return {
    ...config,
    ...(typeof entry.url === "string" && entry.url ? { url: entry.url } : {}),
    ...(typeof entry.module === "string" && entry.module ? { module: entry.module } : {}),
    ...(typeof entry.styles === "string" ? { styles: entry.styles } : {}),
  }
}
