// @vitest-environment jsdom

import { cleanup, fireEvent, screen } from "@testing-library/react"
import { afterEach, expect, it } from "vitest"
import { renderRemote } from "@buffet/core/testing"
import Dashboard from "../src/index"

afterEach(cleanup)

it("renders the Orders list at /dashboard/orders and navigates to an order detail page", () => {
  const { navigations, signOut } = renderRemote(Dashboard, {
    user: { id: "1", email: "alex@example.com", name: "Alex" },
    path: "/dashboard/orders",
    basePath: "/dashboard",
  })

  expect(screen.getByText(/Welcome back, Alex/)).toBeTruthy()
  expect(screen.getByText("#1046")).toBeTruthy()
  expect(screen.getByText("Charlie Brown · Dec 12, 2026")).toBeTruthy()

  fireEvent.click(screen.getByRole("link", { name: /#1046/ }))
  expect(navigations).toEqual([{ type: "push", path: "/dashboard/orders/1046" }])
  expect(screen.getByText("Order #1046")).toBeTruthy()
  expect(screen.getByText(/Smart Watch/)).toBeTruthy()

  signOut()
  expect(screen.queryByText(/Welcome back, Alex/)).toBeNull()
})

it("renders an order detail page directly from /dashboard/orders/<id>", () => {
  renderRemote(Dashboard, {
    path: "/dashboard/orders/1045",
    basePath: "/dashboard",
  })

  expect(screen.getByText("Order #1045")).toBeTruthy()
  expect(screen.getByText("Bob Johnson · Dec 11, 2026")).toBeTruthy()
  expect(screen.getByText(/Laptop Backpack/)).toBeTruthy()
})
