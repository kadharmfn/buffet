"use client"

import Link from "next/link"
import { createContext, useContext, type ComponentProps, type ReactNode } from "react"

/**
 * Zones: paths served by a separate Next.js app on the same domain, which
 * the host forwards with a rewrite. A link inside one app can be a client-side
 * <Link>; a link to another app must be a plain <a>, so the browser loads that
 * app's page instead of the current app trying (and failing) to render it.
 */
export const ZONES = ["/blog"] as const

export type Zone = (typeof ZONES)[number] | "host"

/** The zone a path belongs to: one of ZONES, or the host for everything else. */
export function zoneOf(href: string): Zone {
  if (!href.startsWith("/")) return "host"
  const path = href.split(/[?#]/)[0]
  return ZONES.find((zone) => path === zone || path.startsWith(`${zone}/`)) ?? "host"
}

const ZoneContext = createContext<Zone>("host")

/** Wrap an app that serves a zone, so its links know which paths are its own. */
export function ZoneProvider({ zone, children }: { zone: Zone; children: ReactNode }) {
  return <ZoneContext.Provider value={zone}>{children}</ZoneContext.Provider>
}

export function useZone(): Zone {
  return useContext(ZoneContext)
}

/** A <Link> within the current app, and a plain <a> to a page in another app. */
export function ZoneLink({ href, prefetch, ...props }: ComponentProps<"a"> & { href: string; prefetch?: boolean }) {
  const zone = useZone()
  if (href.startsWith("/") && zoneOf(href) === zone) {
    return <Link href={href} prefetch={prefetch} {...props} />
  }
  return <a href={href} {...props} />
}
