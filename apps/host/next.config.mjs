// Where the blog app is deployed: the host forwards /blog to it. `npm run dev`
// and the smoke tests serve it on :3003. Read at build time, so changing it
// needs a new build of the host.
const blogUrl = (process.env.BLOG_URL || "http://localhost:3003").replace(/\/$/, "")

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return {
      // beforeFiles: checked before the host's own pages and public files.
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
