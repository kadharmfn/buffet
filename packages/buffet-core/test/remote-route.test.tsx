// @vitest-environment jsdom

import { cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react"
import { createElement, type ReactNode } from "react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"

const navigation = vi.hoisted(() => ({ pathname: "/dashboard", push: vi.fn(), replace: vi.fn(), back: vi.fn() }))

vi.mock("next/navigation", () => ({
  usePathname: () => navigation.pathname,
  useRouter: () => navigation,
}))

import { BuffetLink, BuffetRouterProvider } from "../src/router/buffet-router"
import { pathUnder, RemoteRouteProvider, useRemoteRoute } from "../src/router/remote-route"

beforeEach(() => {
  navigation.pathname = "/dashboard"
  navigation.push.mockClear()
})
afterEach(cleanup)

function mountedAt(basePath: string) {
  return ({ children }: { children: ReactNode }) =>
    createElement(BuffetRouterProvider, null, createElement(RemoteRouteProvider, { basePath, children }))
}

it("splits the host's pathname at the remote's base path", () => {
  expect(pathUnder("/dashboard", "/dashboard")).toBe("/")
  expect(pathUnder("/dashboard", "/dashboard/")).toBe("/")
  expect(pathUnder("/dashboard/", "/dashboard/orders/1042")).toBe("/orders/1042")
  expect(pathUnder("/dashboard", "/dashboards")).toBeNull()
  expect(pathUnder("/dashboard", "/shop")).toBeNull()
})

it("gives a remote its own path and builds links under its base path", () => {
  navigation.pathname = "/dashboard/orders/1042"
  const { result } = renderHook(() => useRemoteRoute(), { wrapper: mountedAt("/dashboard") })

  expect(result.current.path).toBe("/orders/1042")
  expect(result.current.href("/")).toBe("/dashboard")
  expect(result.current.href("/orders")).toBe("/dashboard/orders")
  expect(result.current.href("orders")).toBe("/dashboard/orders")

  result.current.push("/orders")
  expect(navigation.push).toHaveBeenCalledWith("/dashboard/orders")
})

it("explains what's missing when a remote has no base path", () => {
  const wrapper = ({ children }: { children: ReactNode }) => createElement(BuffetRouterProvider, null, children)
  vi.spyOn(console, "error").mockImplementation(() => {})
  expect(() => renderHook(() => useRemoteRoute(), { wrapper })).toThrow(/basePath/)
})

it("navigates with the host's router on a plain click and leaves other clicks to the browser", () => {
  render(createElement(BuffetRouterProvider, null, createElement(BuffetLink, { href: "/shop" }, "Shop")))
  const link = screen.getByRole("link", { name: "Shop" })
  expect(link.getAttribute("href")).toBe("/shop")

  // jsdom can't open a new tab; stop the browser's own handling once React has seen the click.
  const stopBrowser = (event: Event) => event.preventDefault()
  window.addEventListener("click", stopBrowser)
  fireEvent.click(link, { metaKey: true })
  window.removeEventListener("click", stopBrowser)
  expect(navigation.push).not.toHaveBeenCalled()

  fireEvent.click(link)
  expect(navigation.push).toHaveBeenCalledWith("/shop")
})
