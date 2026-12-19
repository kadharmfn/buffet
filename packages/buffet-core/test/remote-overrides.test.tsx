// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { createElement } from "react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { loadRemoteApp } from "../src/loader/remote-loader"
import { clearRemoteOverride, resolveRemoteOverride } from "../src/loader/remote-overrides"

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {})
  window.sessionStorage.clear()
  window.history.replaceState(null, "", "/")
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  window.sessionStorage.clear()
  window.history.replaceState(null, "", "/")
})

it("ignores URL and sessionStorage overrides when allowOverrides is false or omitted", () => {
  window.history.replaceState(null, "", "/?buffet-remote:dashboard=http://localhost:3999")
  window.sessionStorage.setItem("buffet:override:dashboard", "http://localhost:3999")

  expect(resolveRemoteOverride("dashboard")).toBeNull()
  expect(resolveRemoteOverride("dashboard", false)).toBeNull()
})

it("reads ?buffet-remote:<name>, stores it in sessionStorage, and clears it on request", () => {
  window.history.replaceState(null, "", "/?buffet-remote:dashboard=http://localhost:3999")

  expect(resolveRemoteOverride("dashboard", true)).toBe("http://localhost:3999")
  expect(window.sessionStorage.getItem("buffet:override:dashboard")).toBe("http://localhost:3999")

  // Persists across navigations without the query param
  window.history.replaceState(null, "", "/dashboard")
  expect(resolveRemoteOverride("dashboard", true)).toBe("http://localhost:3999")

  clearRemoteOverride("dashboard")
  expect(window.sessionStorage.getItem("buffet:override:dashboard")).toBeNull()
  expect(resolveRemoteOverride("dashboard", true)).toBeNull()
})

it("shows an override badge when allowed and active, and ignores it in production", async () => {
  window.history.replaceState(null, "", "/?buffet-remote:dashboard=http://localhost:1")

  const ProdDashboard = loadRemoteApp({
    name: "dashboard",
    url: "http://localhost:2",
    scope: "dashboard",
    module: "./remote.js",
    timeout: 500,
    retries: 0,
  })

  render(createElement(ProdDashboard))
  expect(await screen.findByText("Dashboard is unavailable right now")).toBeTruthy()
  expect(screen.queryByTestId("buffet-override-badge")).toBeNull()
  expect(window.sessionStorage.getItem("buffet:override:dashboard")).toBeNull()

  cleanup()

  const PreviewDashboard = loadRemoteApp(
    {
      name: "dashboard",
      url: "http://localhost:2",
      scope: "dashboard",
      module: "./remote.js",
      timeout: 500,
      retries: 0,
    },
    { allowOverrides: true },
  )

  render(createElement(PreviewDashboard))
  const badge = await screen.findByTestId("buffet-override-badge")
  expect(badge.textContent).toContain("http://localhost:1")
  expect(window.sessionStorage.getItem("buffet:override:dashboard")).toBe("http://localhost:1")

  fireEvent.click(screen.getByRole("button", { name: "Clear" }))
  expect(screen.queryByTestId("buffet-override-badge")).toBeNull()
  expect(window.sessionStorage.getItem("buffet:override:dashboard")).toBeNull()
})
