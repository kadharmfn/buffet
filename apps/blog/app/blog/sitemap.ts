import type { MetadataRoute } from "next"
import { posts } from "./posts"

// Served at /blog/sitemap.xml. The host forwards /blog to this app, so it
// shares the host's domain; robots.txt on the host points here.
const siteUrl = (process.env.SITE_URL || "https://buffet.kadhar.dev").replace(/\/$/, "")

export default function sitemap(): MetadataRoute.Sitemap {
  const latest = posts.reduce((a, b) => (a.publishedAt > b.publishedAt ? a : b)).publishedAt
  return [
    { url: `${siteUrl}/blog`, lastModified: latest, changeFrequency: "weekly", priority: 0.7 },
    ...posts.map((post) => ({
      url: `${siteUrl}/blog/${post.slug}`,
      lastModified: post.publishedAt,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ]
}
