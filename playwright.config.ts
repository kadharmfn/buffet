import { defineConfig, devices } from "@playwright/test"

// Not 3000, so the tests don't clash with a dev server already running there.
const HOST_PORT = 3100

// Set E2E_BASE_URL (and E2E_REMOTE_URL) to run the same tests against a
// deployed site instead of local builds, for example after each deploy.
const deployed = process.env.E2E_BASE_URL

/**
 * Smoke tests across apps: the built host, the built dashboard remote and
 * the built blog app, each on its own server, as they run in production.
 * Build first, with the host forwarding /blog to the blog app:
 *   BLOG_URL=http://localhost:3003 npm run build && npm run test:e2e
 */
export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.e2e.ts",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: deployed ?? `http://localhost:${HOST_PORT}`,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Locally and in CI: start both built apps, each on its own server.
  webServer: deployed
    ? undefined
    : [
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
        {
          // The blog app, which the host forwards /blog to when built with
          // BLOG_URL=http://localhost:3003.
          command: "npm run start -w blog",
          url: "http://localhost:3003/blog",
          reuseExistingServer: !process.env.CI,
        },
      ],
})
