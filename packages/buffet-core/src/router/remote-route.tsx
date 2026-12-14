"use client"

import { createContext, useContext, type ReactNode } from "react"
import { useBuffetRouter } from "./buffet-router"

/*
 * A remote mounted at a base path owns every URL under it. The host routes
 * /dashboard and /dashboard/... to the page that loads the dashboard remote,
 * and the remote decides what to show for the rest of the path. The URL stays
 * the host's: the remote reads it from the host's router and changes it
 * through the host's router, so the address bar, the back button and deep
 * links work the same as for the host's own pages.
 */

const BasePathContext = createContext<string | null>(null)

function trimSlash(path: string) {
  return path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path
}

export function RemoteRouteProvider({ basePath, children }: { basePath: string; children: ReactNode }) {
  return <BasePathContext.Provider value={trimSlash(basePath)}>{children}</BasePathContext.Provider>
}

/** Splits the host's pathname into the remote's base path and the path under it. */
export function pathUnder(basePath: string, pathname: string): string | null {
  const base = trimSlash(basePath)
  const current = trimSlash(pathname)
  if (current === base) return "/"
  if (current.startsWith(`${base}/`)) return current.slice(base.length)
  return null
}

/**
 * For a remote mounted at a base path: where the user is within the remote,
 * and how to link and navigate to the remote's other pages.
 *
 *   path        "/" at the base path, "/orders/1042" at /dashboard/orders/1042
 *   href(to)    the full URL for one of the remote's paths: href("/orders") is "/dashboard/orders"
 *   push(to)    navigate to one of the remote's paths with the host's router
 */
export function useRemoteRoute() {
  const basePath = useContext(BasePathContext)
  const router = useBuffetRouter()
  if (basePath === null) {
    throw new Error("useRemoteRoute needs a remote loaded with a basePath in its RemoteAppConfig")
  }

  const href = (to: string) => {
    const path = to.startsWith("/") ? to : `/${to}`
    return path === "/" ? basePath : `${basePath}${path}`
  }

  return {
    basePath,
    path: pathUnder(basePath, router.pathname) ?? "/",
    href,
    push: (to: string) => router.push(href(to)),
  }
}
