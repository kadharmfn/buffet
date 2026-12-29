import type { MetadataRoute } from "next"
import { siteUrl } from "./site-url"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/login", "/dashboard", "/api/"] },
    sitemap: [`${siteUrl}/sitemap.xml`, `${siteUrl}/blog/sitemap.xml`],
  }
}
