import { expect, it } from "vitest"
import sitemap from "../app/sitemap"
import robots from "../app/robots"
import blogSitemap from "../../blog/app/blog/sitemap"
import { posts } from "../../blog/app/blog/posts"

it("lists the host's public pages and leaves out signed-in ones", () => {
  const urls = sitemap().map((entry) => entry.url)
  expect(urls).toEqual(["https://buffet.kadhar.dev/", "https://buffet.kadhar.dev/docs", "https://buffet.kadhar.dev/shop"])
  expect(urls.some((url) => url.includes("/login") || url.includes("/dashboard"))).toBe(false)
})

it("points robots.txt at both sitemaps and blocks signed-in pages", () => {
  const { rules, sitemap: maps } = robots()
  expect(maps).toEqual(["https://buffet.kadhar.dev/sitemap.xml", "https://buffet.kadhar.dev/blog/sitemap.xml"])
  expect(Array.isArray(rules) ? rules[0].disallow : rules.disallow).toContain("/dashboard")
})

it("lists the blog index and every post", () => {
  const urls = blogSitemap().map((entry) => entry.url)
  expect(urls[0]).toBe("https://buffet.kadhar.dev/blog")
  expect(urls).toHaveLength(posts.length + 1)
  for (const post of posts) expect(urls).toContain(`https://buffet.kadhar.dev/blog/${post.slug}`)
})
