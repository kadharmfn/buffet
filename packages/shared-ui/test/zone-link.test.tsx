// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ZoneLink, ZoneProvider, zoneOf } from "../src/components/zone-link"

// A stand-in for next/link that marks itself, so the test can tell the two apart.
vi.mock("next/link", () => ({
  default: ({ href, children, prefetch: _prefetch, ...props }: { href: string; children: React.ReactNode; prefetch?: boolean }) => (
    <a href={href} data-client-link="" {...props}>
      {children}
    </a>
  ),
}))

afterEach(cleanup)

describe("zoneOf", () => {
  it("puts /blog and everything under it in the blog zone", () => {
    expect(zoneOf("/blog")).toBe("/blog")
    expect(zoneOf("/blog/shared-state-management")).toBe("/blog")
    expect(zoneOf("/blog?tag=react#top")).toBe("/blog")
  })

  it("leaves every other path with the host", () => {
    expect(zoneOf("/")).toBe("host")
    expect(zoneOf("/shop")).toBe("host")
    expect(zoneOf("/blogroll")).toBe("host")
    expect(zoneOf("/#features")).toBe("host")
  })
})

describe("ZoneLink", () => {
  const isClientLink = (name: string) => screen.getByRole("link", { name }).hasAttribute("data-client-link")

  it("in the host: a client-side link to the host's pages, a full page load to the blog", () => {
    render(
      <>
        <ZoneLink href="/shop">Shop</ZoneLink>
        <ZoneLink href="/blog">Blog</ZoneLink>
      </>,
    )
    expect(isClientLink("Shop")).toBe(true)
    expect(isClientLink("Blog")).toBe(false)
  })

  it("in the blog app: the other way round", () => {
    render(
      <ZoneProvider zone="/blog">
        <ZoneLink href="/shop">Shop</ZoneLink>
        <ZoneLink href="/blog/module-federation-best-practices">Post</ZoneLink>
      </ZoneProvider>,
    )
    expect(isClientLink("Shop")).toBe(false)
    expect(isClientLink("Post")).toBe(true)
  })

  it("never uses a client-side link for another site", () => {
    render(<ZoneLink href="https://github.com/kadharmfn/buffet">GitHub</ZoneLink>)
    expect(isClientLink("GitHub")).toBe(false)
  })
})
