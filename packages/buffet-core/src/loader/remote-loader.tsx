"use client"

import * as React from "react"
import { lazy, Suspense, useEffect, useMemo, useState, type ComponentType } from "react"
import * as ReactDOM from "react-dom"
import * as JSXRuntime from "react/jsx-runtime"
import type { RemoteAppConfig } from "../types"
import { RemoteAppBoundary } from "../components/remote-app-boundary"
import { RemoteRouteProvider } from "../router/remote-route"
import { RemoteLoadError } from "../monitoring/remote-errors"
import * as BuffetCore from "../index"
import { clearRemoteOverride, resolveRemoteOverride } from "./remote-overrides"

/**
 * The share scope: the host's own copies of the modules a remote must not
 * bundle twice. A remote built with Buffet's build setup imports these by name,
 * and the build points those imports here instead of bundling them. One React
 * means hooks work; one @buffet/core means the remote sees the host's sign-in
 * and shared state.
 */
export const SHARE_SCOPE_KEY = "__BUFFET_SHARED__"

export function createShareScope(): Record<string, unknown> {
  return {
    react: React,
    "react-dom": ReactDOM,
    "react/jsx-runtime": JSXRuntime,
    "@buffet/core": BuffetCore,
  }
}

export const SHARED_DEPENDENCIES = Object.keys(createShareScope())

function shareDependencies() {
  const scope = globalThis as Record<string, unknown>
  scope[SHARE_SCOPE_KEY] ??= createShareScope()
}

// Failed attempts per remote. After a failure, the next import adds a query
// string so the browser fetches the module again instead of reusing the error.
const failures = new Map<string, number>()

function entryUrl(config: RemoteAppConfig) {
  const base = config.url.endsWith("/") ? config.url : `${config.url}/`
  const url = new URL(config.module, base)
  const failed = failures.get(config.name) ?? 0
  if (failed > 0) url.searchParams.set("attempt", String(failed))
  return url.href
}

class RemoteTimeoutError extends Error {}

function withTimeout<T>(promise: Promise<T>, ms: number, message: string) {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new RemoteTimeoutError(message)), ms)
    promise.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (error) => {
        clearTimeout(timer)
        reject(error)
      },
    )
  })
}

function loadStyles(config: RemoteAppConfig) {
  if (!config.styles || typeof document === "undefined") return Promise.resolve()
  const base = config.url.endsWith("/") ? config.url : `${config.url}/`
  const href = new URL(config.styles, base)
  const failed = failures.get(config.name) ?? 0
  if (failed > 0) href.searchParams.set("attempt", String(failed))
  if (document.querySelector(`link[data-buffet-remote="${config.name}"]`)) return Promise.resolve()

  return new Promise<void>((resolve) => {
    const link = document.createElement("link")
    link.rel = "stylesheet"
    link.href = href.href
    link.dataset.buffetRemote = config.name
    link.onload = () => resolve()
    // A missing stylesheet shouldn't block the app. Remove the failed link so
    // the next attempt adds it again instead of assuming it loaded.
    link.onerror = () => {
      link.remove()
      resolve()
    }
    document.head.appendChild(link)
  })
}

const LOCAL_HOSTS = ["localhost", "127.0.0.1", "[::1]"]

// A host deployed without its remote URLs would otherwise send every visitor's
// browser to their own localhost. Fail with a message that says what to set.
function checkConfigured(config: RemoteAppConfig, isOverride = false) {
  if (!config.url) throw new RemoteLoadError(config.name, `Remote app "${config.name}" has no url configured`)
  if (isOverride) return
  const remote = new URL(config.url).hostname
  if (LOCAL_HOSTS.includes(remote) && !LOCAL_HOSTS.includes(window.location.hostname)) {
    throw new RemoteLoadError(config.name, `Remote app "${config.name}" points at ${config.url}. Set its URL for this deployment.`)
  }
}

async function importRemote(config: RemoteAppConfig, isOverride = false): Promise<ComponentType<any>> {
  checkConfigured(config, isOverride)
  shareDependencies()
  const attempts = 1 + (config.retries ?? 0)
  const timeout = config.timeout ?? 5000
  let lastError: unknown

  for (let attempt = 0; attempt < attempts; attempt++) {
    const url = entryUrl(config)
    try {
      const [module] = await Promise.all([
        withTimeout(
          import(/* webpackIgnore: true */ url),
          timeout,
          `Timed out after ${timeout} ms`,
        ),
        loadStyles(config),
      ])
      const component = module.default ?? module
      if (typeof component !== "function") {
        throw new RemoteLoadError(config.name, `${url.split("?")[0]} doesn't export a component as its default export`)
      }
      failures.delete(config.name)
      return component
    } catch (error) {
      lastError = error
      failures.set(config.name, (failures.get(config.name) ?? 0) + 1)
      // Retry fast failures (a refused connection, a blip). Don't retry a timeout:
      // a server that hung once will likely hang again, and each retry would add
      // another full timeout to the user's wait. Don't retry a module that loaded
      // but has no component either: it will be the same file next time.
      if (error instanceof RemoteTimeoutError) break
      if (error instanceof RemoteLoadError) throw error
      if (attempt < attempts - 1) await new Promise((r) => setTimeout(r, 300 * 2 ** attempt))
    }
  }

  console.error(`Failed to load remote app: ${config.name}`, lastError)
  const reason = lastError instanceof RemoteTimeoutError ? ` (${lastError.message.toLowerCase()})` : ""
  throw new RemoteLoadError(config.name, `Remote app "${config.name}" isn't reachable at ${entryUrl(config).split("?")[0]}${reason}`)
}

/**
 * Load a remote application from its own URL at runtime.
 * Returns a component that renders the remote inside an error boundary.
 */
export function loadRemoteApp(config: RemoteAppConfig, options?: { allowOverrides?: boolean }) {
  return function RemoteAppWrapper(props: any) {
    const [attempt, setAttempt] = useState(0)
    const [mounted, setMounted] = useState(false)
    const [overrideUrl, setOverrideUrl] = useState<string | null>(null)

    useEffect(() => {
      setOverrideUrl(resolveRemoteOverride(config.name, options?.allowOverrides))
      setMounted(true)
    }, [])

    const effectiveConfig = useMemo(
      () => (overrideUrl ? { ...config, url: overrideUrl } : config),
      [overrideUrl],
    )

    // A new lazy component per attempt, so "Try again" really loads again.
    const Remote = useMemo(
      () => lazy(async () => ({ default: await importRemote(effectiveConfig, !!overrideUrl) })),
      [attempt, effectiveConfig, overrideUrl],
    )

    const fallback = config.fallback || <RemoteAppLoading />
    // Remotes load in the browser only; the server renders the fallback.
    if (!mounted) return fallback

    const remote = (
      <>
        {overrideUrl && (
          <div
            data-testid="buffet-override-badge"
            className="mb-3 inline-flex items-center gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-xs text-amber-900 dark:text-amber-200"
          >
            <span>
              Local override active for <strong>{config.name}</strong>: <code>{overrideUrl}</code>
            </span>
            <button
              type="button"
              onClick={() => {
                clearRemoteOverride(config.name)
                setOverrideUrl(null)
                setAttempt((n) => n + 1)
              }}
              className="underline font-medium hover:opacity-80"
            >
              Clear
            </button>
          </div>
        )}
        <RemoteAppBoundary key={attempt} name={config.name} onRetry={() => setAttempt((n) => n + 1)}>
          <Suspense fallback={fallback}>
            <Remote {...props} />
          </Suspense>
        </RemoteAppBoundary>
      </>
    )
    return config.basePath ? <RemoteRouteProvider basePath={config.basePath}>{remote}</RemoteRouteProvider> : remote
  }
}

function RemoteAppLoading() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-muted-foreground">Loading application...</p>
      </div>
    </div>
  )
}
