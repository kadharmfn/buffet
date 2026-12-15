/**
 * The blog as its own Next.js app (a "zone"). The host sends every request
 * for /blog to this app, so users see one site on one domain.
 *
 * Its pages live under app/blog, and its public files under public/blog,
 * so every URL it serves starts with /blog. Its own JavaScript and CSS are
 * served under /blog-static, so they never clash with the host's /_next files.
 */

/** @type {import('next').NextConfig} */
const nextConfig = {
  assetPrefix: "/blog-static",
  images: {
    unoptimized: true,
  },
}

export default nextConfig
