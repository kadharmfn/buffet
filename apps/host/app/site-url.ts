// The public address of the site, used for absolute URLs in the sitemap and
// robots.txt. Set SITE_URL for another domain; it's read at build time.
export const siteUrl = (process.env.SITE_URL || "https://buffet.kadhar.dev").replace(/\/$/, "")
