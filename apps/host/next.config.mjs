// Where the blog app is deployed. While the blog moves out of the host, this
// is the switch: set it and /blog is served by the blog app; unset it and the
// host serves its own copy again.
const blogUrl = process.env.BLOG_URL?.replace(/\/$/, "")

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    if (!blogUrl) return []
    return {
      // beforeFiles: checked before the host's own pages, so they win over
      // the host's copy of the blog while it still exists.
      beforeFiles: [
        { source: "/blog", destination: `${blogUrl}/blog` },
        { source: "/blog/:path+", destination: `${blogUrl}/blog/:path+` },
        // The blog app's JavaScript and CSS (its assetPrefix).
        { source: "/blog-static/:path+", destination: `${blogUrl}/blog-static/:path+` },
      ],
    }
  },
}

export default nextConfig
