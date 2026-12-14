// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react"
import { createElement } from "react"
import { dirname, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { RemoteAppBoundary } from "../src/components/remote-app-boundary"
import { loadRemoteApp } from "../src/loader/remote-loader"
import { onRemoteError, sendRemoteErrors, type RemoteErrorDetail } from "../src/monitoring/remote-errors"

let stops: Array<() => void> = []
beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {})
})
afterEach(() => {
  stops.forEach((stop) => stop())
  stops = []
  cleanup()
  vi.restoreAllMocks()
})

// jsdom's Blob has no text(); read it the way older browsers did.
function readBlob(blob: Blob) {
  return new Promise<string>((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.readAsText(blob)
  })
}

function collect() {
  const seen: RemoteErrorDetail[] = []
  stops.push(onRemoteError((detail) => seen.push(detail)))
  return seen
}

it("keeps the page working when a remote is offline, and reports it as a load failure", async () => {
  const seen = collect()
  // Nothing listens on this port: the remote is "offline".
  const Dashboard = loadRemoteApp({
    name: "dashboard",
    url: "http://localhost:1",
    scope: "dashboard",
    module: "./remote.js",
    timeout: 2000,
    retries: 0,
  })

  render(
    createElement(
      "div",
      null,
      createElement("nav", null, createElement("a", { href: "/shop" }, "Shop")),
      createElement(Dashboard),
    ),
  )

  expect(await screen.findByText("Dashboard is unavailable right now")).toBeTruthy()
  expect(screen.getByRole("link", { name: "Shop" })).toBeTruthy()
  expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy()
  expect(seen).toHaveLength(1)
  expect(seen[0]).toMatchObject({ name: "dashboard", phase: "load" })
  expect(seen[0].message).toMatch(/isn't reachable at http:\/\/localhost:1\/remote\.js/)
})

it("doesn't retry a remote that loads but has no component, and says so", async () => {
  const seen = collect()
  const fixtures = resolve(dirname(fileURLToPath(import.meta.url)), "fixtures")
  const Remote = loadRemoteApp({
    name: "reports",
    url: pathToFileURL(fixtures).href,
    scope: "reports",
    module: "./no-component.js",
    retries: 2,
  })

  render(createElement(Remote))

  expect(await screen.findByText("Reports is unavailable right now")).toBeTruthy()
  expect(seen).toHaveLength(1)
  expect(seen[0]).toMatchObject({ name: "reports", phase: "load" })
  expect(seen[0].message).toMatch(/no-component\.js doesn't export a component as its default export$/)
})

it("reports a remote that crashes while rendering as a render failure", () => {
  const seen = collect()
  function Broken(): never {
    throw new Error("orders is undefined")
  }

  render(createElement(RemoteAppBoundary, { name: "dashboard" }, createElement(Broken)))

  expect(screen.getByRole("alert").textContent).toContain("orders is undefined")
  expect(seen).toHaveLength(1)
  expect(seen[0]).toMatchObject({ name: "dashboard", phase: "render", message: "orders is undefined", page: "/" })
})

it("posts each report without the raw error objects", async () => {
  const beacon = vi.fn((_url: string, _body: Blob) => true)
  Object.defineProperty(navigator, "sendBeacon", { value: beacon, configurable: true })
  stops.push(sendRemoteErrors({ endpoint: "/api/remote-errors" }))

  function Broken(): never {
    throw new Error("boom")
  }
  render(createElement(RemoteAppBoundary, { name: "dashboard" }, createElement(Broken)))

  expect(beacon).toHaveBeenCalledTimes(1)
  const [url, blob] = beacon.mock.calls[0]
  expect(url).toBe("/api/remote-errors")
  const report = JSON.parse(await readBlob(blob))
  expect(report).toMatchObject({ name: "dashboard", phase: "render", message: "boom" })
  expect(Object.keys(report).sort()).toEqual(["message", "name", "page", "phase", "time"])
})

it("sends nothing at a sample rate of 0, or after it's stopped", () => {
  const beacon = vi.fn(() => true)
  Object.defineProperty(navigator, "sendBeacon", { value: beacon, configurable: true })
  stops.push(sendRemoteErrors({ endpoint: "/a", sampleRate: 0 }))
  const stop = sendRemoteErrors({ endpoint: "/b" })
  stop()

  function Broken(): never {
    throw new Error("boom")
  }
  render(createElement(RemoteAppBoundary, { name: "dashboard" }, createElement(Broken)))

  expect(beacon).not.toHaveBeenCalled()
})
