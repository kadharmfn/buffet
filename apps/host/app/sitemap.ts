import type { MetadataRoute } from "next"
import { siteUrl } from "./site-url"

// The host's public pages. The blog is its own app, so it serves its own
// sitemap at /blog/sitemap.xml, and robots.txt lists both. /login and
// /dashboard are left out because they're behind sign-in.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}/docs`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/shop`, changeFrequency: "monthly", priority: 0.5 },
  ]
}
