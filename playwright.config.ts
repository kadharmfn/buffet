import { defineConfig, devices } from "@playwright/test"

// Not 3000, so the tests don't clash with a dev server already running there.
const HOST_PORT = 3100

/**
 * Smoke tests across apps: the built host and the built dashboard remote,
 * each on its own server, as they run in production. Build first:
 *   npm run build && npm run test:e2e
 */
export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.e2e.ts",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: `http://localhost:${HOST_PORT}`,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      // The host: its pages, and the share scope the remote uses.
      command: `npm run start -w host -- -p ${HOST_PORT}`,
      url: `http://localhost:${HOST_PORT}/health`,
      reuseExistingServer: !process.env.CI,
    },
    {
      // The dashboard remote: remote.js and remote.css, on another origin.
      command: "npm run start -w dashboard",
      url: "http://localhost:3001/remote.js",
      reuseExistingServer: !process.env.CI,
    },
  ],
})
