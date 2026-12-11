// @vitest-environment jsdom

import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { cleanup, render, screen } from "@testing-library/react"
import { createElement } from "react"
import { afterEach, expect, it } from "vitest"
import { Button, Card } from "../src/ui"

afterEach(cleanup)

const uiDir = join(__dirname, "../src/ui")

it("styles components with theme tokens, not fixed colours", () => {
  render(createElement(Button, null, "Save"))
  render(createElement(Card, { "data-testid": "card" }))

  expect(screen.getByRole("button", { name: "Save" }).className).toContain("bg-primary")
  expect(screen.getByTestId("card").className).toContain("bg-card")
})

it("renders a Button as its child with asChild", () => {
  render(createElement(Button, { asChild: true }, createElement("a", { href: "/shop" }, "Shop")))

  const link = screen.getByRole("link", { name: "Shop" })
  expect(link.getAttribute("href")).toBe("/shop")
  expect(link.className).toContain("bg-primary")
})

// Remotes bundle these components without Next.js (the dashboard is built with esbuild),
// so a Next import here would break every remote that uses @buffet/shared-ui/ui.
it("keeps the ui entry free of Next.js imports", () => {
  for (const file of readdirSync(uiDir)) {
    const source = readFileSync(join(uiDir, file), "utf8")
    expect(source, file).not.toMatch(/from ["']next(\/|["'])/)
  }
})
