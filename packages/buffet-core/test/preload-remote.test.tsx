// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { createElement } from "react"
import { dirname, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { afterEach, beforeEach, expect, it, vi } from "vitest"

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
}))

import * as loader from "../src/loader/remote-loader"
import { onRemoteError, type RemoteErrorDetail } from "../src/monitoring/remote-errors"
import { BuffetLink, BuffetRouterProvider } from "../src/router/buffet-router"
import type { RemoteAppConfig } from "../src/types"

const fixtures = resolve(dirname(fileURLToPath(import.meta.url)), "fixtures")

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  document.head.innerHTML = ""
})

it("caches a preloaded remote so loadRemoteApp reuses it", async () => {
  const config: RemoteAppConfig = {
    name: "hello-preload",
    url: pathToFileURL(fixtures).href,
    scope: "hello",
    module: "./hello-remote.js",
  }

  await expect(loader.preloadRemote(config)).resolves.toBeUndefined()

  const Remote = loader.loadRemoteApp(config)
  render(createElement(Remote))
  // Wait for Suspense to resolve without error boundary
  await new Promise((r) => setTimeout(r, 50))
  expect(screen.queryByText(/is unavailable right now/)).toBeNull()
})

it("swallows failed preloads silently and lets loadRemoteApp run normally on render", async () => {
  const seen: RemoteErrorDetail[] = []
  const stop = onRemoteError((detail) => seen.push(detail))

  try {
    const config: RemoteAppConfig = {
      name: "offline-preload",
      url: "http://localhost:1",
      scope: "offline",
      module: "./remote.js",
      timeout: 500,
      retries: 0,
    }

    await expect(loader.preloadRemote(config)).resolves.toBeUndefined()
    expect(seen).toHaveLength(0)

    const Remote = loader.loadRemoteApp(config)
    render(createElement(Remote))

    expect(await screen.findByText("Offline-preload is unavailable right now")).toBeTruthy()
    expect(seen).toHaveLength(1)
  } finally {
    stop()
  }
})

it("preloads a remote when a BuffetLink to its basePath is hovered or focused", () => {
  const spy = vi.spyOn(loader, "preloadRemote").mockResolvedValue(undefined)
  const remotes: Record<string, RemoteAppConfig> = {
    dashboard: {
      name: "dashboard",
      url: "http://localhost:3001",
      scope: "dashboard",
      module: "./remote.js",
      basePath: "/dashboard",
    },
  }

  render(
    createElement(
      BuffetRouterProvider,
      { remotes },
      createElement(BuffetLink, { href: "/dashboard/orders" }, "Orders"),
      createElement(BuffetLink, { href: "/dashboard", prefetch: false }, "NoPrefetch"),
      createElement(BuffetLink, { href: "/shop" }, "Shop"),
    ),
  )

  fireEvent.mouseEnter(screen.getByRole("link", { name: "Orders" }))
  expect(spy).toHaveBeenCalledTimes(1)
  expect(spy).toHaveBeenCalledWith(remotes.dashboard)

  fireEvent.focus(screen.getByRole("link", { name: "Orders" }))
  expect(spy).toHaveBeenCalledTimes(2)

  fireEvent.mouseEnter(screen.getByRole("link", { name: "NoPrefetch" }))
  fireEvent.mouseEnter(screen.getByRole("link", { name: "Shop" }))
  expect(spy).toHaveBeenCalledTimes(2)
})
