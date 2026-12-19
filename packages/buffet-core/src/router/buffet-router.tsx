"use client"

import { createContext, useContext, type AnchorHTMLAttributes, type ReactNode } from "react"
import { useRouter, usePathname } from "next/navigation"
import type { RemoteAppConfig } from "../types"
import { preloadRemote } from "../loader/remote-loader"
import { pathUnder } from "./remote-route"

interface BuffetRouterContext {
  push: (path: string) => void
  replace: (path: string) => void
  back: () => void
  pathname: string
  remotes?: Record<string, RemoteAppConfig>
}

const RouterContext = createContext<BuffetRouterContext | null>(null)

/**
 * Router provider for cross-app navigation
 */
export function BuffetRouterProvider({
  children,
  remotes,
}: {
  children: ReactNode
  remotes?: Record<string, RemoteAppConfig>
}) {
  const router = useRouter()
  const pathname = usePathname()

  const push = (path: string) => {
    router.push(path)

    // Notify other micro-apps
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("buffet:navigation", {
          detail: { path, type: "push" },
        }),
      )
    }
  }

  const replace = (path: string) => {
    router.replace(path)

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("buffet:navigation", {
          detail: { path, type: "replace" },
        }),
      )
    }
  }

  const back = () => {
    router.back()
  }

  return <RouterContext.Provider value={{ push, replace, back, pathname, remotes }}>{children}</RouterContext.Provider>
}

/**
 * Hook for cross-app navigation
 */
export function useBuffetRouter() {
  const context = useContext(RouterContext)

  if (!context) {
    throw new Error("useBuffetRouter must be used within BuffetRouterProvider")
  }

  return context
}

/**
 * A link to a page anywhere on the host's domain, for use in remotes.
 *
 * It renders a real <a href>, so the link can be opened in a new tab, copied
 * and crawled. A plain left click navigates with the host's router instead of
 * reloading the page, so the host and any state in memory stay loaded.
 */
export function BuffetLink({
  href,
  prefetch = true,
  onClick,
  onMouseEnter,
  onFocus,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; prefetch?: boolean }) {
  const router = useBuffetRouter()

  const maybePreload = () => {
    if (!prefetch || !router.remotes) return
    const match = Object.values(router.remotes).find(
      (remote) => remote.basePath && pathUnder(remote.basePath, href) !== null,
    )
    if (match) {
      void preloadRemote(match)
    }
  }

  return (
    <a
      href={href}
      {...props}
      onMouseEnter={(event) => {
        onMouseEnter?.(event)
        maybePreload()
      }}
      onFocus={(event) => {
        onFocus?.(event)
        maybePreload()
      }}
      onClick={(event) => {
        onClick?.(event)
        const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
        if (event.defaultPrevented || event.button !== 0 || modified || props.target || props.download !== undefined) return
        event.preventDefault()
        router.push(href)
      }}
    />
  )
}
