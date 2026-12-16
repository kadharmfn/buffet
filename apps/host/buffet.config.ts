/**
 * Buffet Configuration
 * Central configuration for the microfront-end architecture
 */

import type { BuffetConfig } from "@buffet/core"

const config: BuffetConfig = {
  // Remotes are added here as they're built.
  remotes: {
    dashboard: {
      name: "dashboard",
      // Where the dashboard remote is deployed. `npm run dev` serves it on :3001.
      url: process.env.NEXT_PUBLIC_DASHBOARD_URL || "http://localhost:3001",
      scope: "dashboard",
      module: "./remote.js",
      styles: "./remote.css",
      // The dashboard owns /dashboard and everything under it.
      basePath: "/dashboard",
      timeout: 5000,
      retries: 2,
    },
  },
}

export default config
