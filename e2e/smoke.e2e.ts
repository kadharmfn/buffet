import { expect, REMOTE, signIn, test } from "./fixtures"

test.describe("host pages", () => {
  // The login page stands alone, with a link home instead of the navigation.
  for (const [path, heading, shell] of [
    ["/", /micro.?front/i, true],
    ["/shop", "Shop", true],
    ["/blog", /blog/i, true],
    ["/docs", /docs|documentation/i, true],
    ["/login", "Welcome", false],
  ] as const) {
    test(`${path} loads`, async ({ page }) => {
      const response = await page.goto(path)
      expect(response?.status()).toBe(200)
      await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(heading)
      if (shell) await expect(page.getByRole("link", { name: "Dashboard" }).first()).toBeVisible()
      else await expect(page.getByRole("link", { name: "Buffet" })).toHaveAttribute("href", "/")
    })
  }

  test("an unknown path gets a real 404", async ({ page, consoleErrors }) => {
    const response = await page.goto("/pricing")
    expect(response?.status()).toBe(404)
    await expect(page.getByText("This plate isn't on the menu")).toBeVisible()
    // The browser logs the 404 itself; that's the point of this test.
    consoleErrors.length = 0
  })
})

test.describe("the dashboard remote", () => {
  test("signing in opens the dashboard, loaded from its own server", async ({ page }) => {
    const remote = page.waitForResponse(`${REMOTE}/remote.js`)
    await page.goto("/login")
    await page.getByLabel("Email").first().fill("ada@example.com")
    await page.getByLabel("Password").first().fill("anything")
    await page.getByRole("button", { name: "Sign In" }).first().click()

    await expect(page).toHaveURL("/dashboard")
    expect((await remote).status()).toBe(200)
    await expect(page.getByText("Total Revenue")).toBeVisible()
  })

  test("the cart added in the Shop shows in the dashboard", async ({ page }) => {
    await signIn(page)
    await page.goto("/shop")
    await page.getByRole("button", { name: "Add Desk Lamp to cart" }).click()
    await expect(page.getByRole("status")).toContainText("Desk Lamp added to your cart")

    // A client-side move: the cart in memory and in storage both come along.
    await page.getByRole("link", { name: "Dashboard" }).first().click()
    await expect(page).toHaveURL("/dashboard")
    await expect(page.getByText("Desk Lamp × 1")).toBeVisible()
  })

  test("the remote's own pages work, from a deep link and with the back button", async ({ page }) => {
    await signIn(page)
    await page.goto("/dashboard/orders/1044")
    await expect(page.getByText("Order #1044")).toBeVisible()

    await page.getByRole("link", { name: "Orders", exact: true }).click()
    await expect(page).toHaveURL("/dashboard/orders")

    await page.goBack()
    await expect(page).toHaveURL("/dashboard/orders/1044")
    await expect(page.getByText("Order #1044")).toBeVisible()
  })
})

test.describe("the blog app", () => {
  // On a deployment, only once the host there forwards /blog to the blog app.
  test.skip(!!process.env.E2E_BASE_URL && !process.env.E2E_BLOG_APP, "the deployed host still serves its own blog")

  test("/blog is served by the blog app, on the host's domain", async ({ page }) => {
    const asset = page.waitForResponse((response) => response.url().includes("/blog-static/_next/"))
    await page.goto("/blog")
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Blog")
    // The blog app's own JavaScript, fetched through the host's domain.
    const response = await asset
    expect(new URL(response.url()).origin).toBe(new URL(page.url()).origin)
    expect(response.status()).toBe(200)
  })

  test("moving between the blog and the host keeps you signed in", async ({ page }) => {
    await signIn(page)
    await page.goto("/blog")
    await expect(page.getByRole("button", { name: "Account menu" })).toBeVisible()

    // Within the blog app: a client-side move, the page isn't reloaded.
    await page.evaluate(() => ((window as unknown as { marker: boolean }).marker = true))
    await page.getByRole("link", { name: "Read Article" }).click()
    await expect(page).toHaveURL("/blog/getting-started-microfront-ends")
    expect(await page.evaluate(() => (window as unknown as { marker?: boolean }).marker)).toBe(true)

    // To the host: a full page load into another app, still signed in.
    await page.getByRole("link", { name: "Shop" }).first().click()
    await expect(page).toHaveURL("/shop")
    expect(await page.evaluate(() => (window as unknown as { marker?: boolean }).marker)).toBeUndefined()
    await expect(page.getByRole("button", { name: "Account menu" })).toBeVisible()
  })
})

test.describe("failure isolation", () => {
  test("with the remote offline, the rest of the site works and the failure is reported", async ({
    page,
    consoleErrors,
  }) => {
    await signIn(page)
    // Take the remote offline: every request to its server fails.
    await page.route(`${REMOTE}/**`, (route) => route.abort("connectionrefused"))
    const report = page.waitForRequest((request) => request.url().endsWith("/api/remote-errors"))

    await page.goto("/dashboard")
    await expect(page.getByText("Dashboard is unavailable right now")).toBeVisible()
    await expect(page.getByRole("button", { name: "Try again" })).toBeVisible()

    // The host reported it, as a load failure.
    expect(JSON.parse((await report).postData() ?? "{}")).toMatchObject({ name: "dashboard", phase: "load", page: "/dashboard" })

    // The remote comes back: Try again loads it, without reloading the page.
    await page.unroute(`${REMOTE}/**`)
    await page.getByRole("button", { name: "Try again" }).click()
    await expect(page.getByText("Total Revenue")).toBeVisible()

    // The shell never went away: the Shop is one click off.
    await page.getByRole("link", { name: "Shop" }).first().click()
    await expect(page).toHaveURL("/shop")

    // These errors are the failure we caused, so they don't fail the test.
    consoleErrors.length = 0
  })
})
