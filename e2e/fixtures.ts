import { test as base, expect, type Page } from "@playwright/test"

// Where the dashboard remote is served: the local build, or the deployed one.
export const REMOTE = process.env.E2E_REMOTE_URL ?? "http://localhost:3001"

/** Sign in the way the host's AuthProvider remembers a session. */
export async function signIn(page: Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem("buffet:user", JSON.stringify({ id: "1", email: "ada@example.com", name: "ada" }))
  })
}

// Messages that aren't Buffet's fault: Vercel Analytics only exists on Vercel.
const IGNORED = [/_vercel\/insights/]

/**
 * Every test fails if the page logs an error it didn't expect. A broken
 * remote often shows up there first, before anything looks wrong.
 */
export const test = base.extend<{ consoleErrors: string[] }>({
  consoleErrors: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on("console", (message) => {
        if (message.type() !== "error") return
        const where = message.location().url
        if (IGNORED.some((pattern) => pattern.test(message.text()) || pattern.test(where))) return
        errors.push(`${message.text()} (${where})`)
      })
      page.on("pageerror", (error) => errors.push(error.message))
      await use(errors)
      expect(errors, "console errors").toEqual([])
    },
    { auto: true },
  ],
})

export { expect }
