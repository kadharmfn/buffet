// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react"
import { createElement } from "react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { clearManifestCache, loadManifest, resolveRemoteConfig } from "../src/loader/manifest"
import { loadRemoteApp } from "../src/loader/remote-loader"
import { onRemoteError, type RemoteErrorDetail } from "../src/monitoring/remote-errors"
import type { RemoteAppConfig } from "../src/types"

const baseConfig: RemoteAppConfig = {
  name: "dashboard",
  url: "http://localhost:3001",
  scope: "dashboard",
  module: "./remote.js",
  styles: "./remote.css",
  timeout: 500,
  retries: 0,
}

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {})
  clearManifestCache()
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  clearManifestCache()
})

it("fetches the manifest once per session and merges entries over config", async () => {
  const fetchSpy = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      dashboard: {
        url: "https://dashboard-v2.example.com",
        module: "./v2.js",
        styles: "./v2.css",
      },
    }),
  })
  vi.stubGlobal("fetch", fetchSpy)

  const first = await resolveRemoteConfig(baseConfig, "/remotes.json")
  const second = await resolveRemoteConfig(baseConfig, "/remotes.json")

  expect(fetchSpy).toHaveBeenCalledTimes(1)
  expect(first).toEqual({
    ...baseConfig,
    url: "https://dashboard-v2.example.com",
    module: "./v2.js",
    styles: "./v2.css",
  })
  expect(second).toEqual(first)
})

it("falls back to config and reports with reportRemoteError when the manifest fails to load", async () => {
  const seen: RemoteErrorDetail[] = []
  const stop = onRemoteError((detail) => seen.push(detail))

  try {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
      }),
    )

    const resolved = await resolveRemoteConfig(baseConfig, "/missing.json")
    expect(resolved).toEqual(baseConfig)
    expect(seen).toHaveLength(1)
    expect(seen[0]).toMatchObject({ name: "manifest", phase: "load" })
    expect(seen[0].message).toContain("/missing.json")
  } finally {
    stop()
  }
})

it("loads from the manifest URL and still blocks localhost on a non-local host", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        dashboard: { url: "http://localhost:1" },
      }),
    }),
  )

  const originalLocation = window.location
  Object.defineProperty(window, "location", {
    value: { ...originalLocation, hostname: "host.example.com" },
    configurable: true,
  })

  try {
    const Remote = loadRemoteApp(
      { ...baseConfig, url: "https://dashboard.example.com" },
      { manifest: "/remotes.json" },
    )
    render(createElement(Remote))

    expect(await screen.findByText("Dashboard is unavailable right now")).toBeTruthy()
    await expect(loadManifest("/remotes.json")).resolves.toEqual({
      dashboard: { url: "http://localhost:1" },
    })
  } finally {
    Object.defineProperty(window, "location", { value: originalLocation, configurable: true })
  }
})
