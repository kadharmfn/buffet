/**
 * @buffet/shared-ui/ui
 * The shadcn/ui components every app uses: the host and remotes import them from here, so
 * there is one Button and one Card. Kept free of Next.js imports so a remote built
 * without Next (like the dashboard) can bundle them.
 */

export * from "./badge"
export * from "./button"
export * from "./card"
export * from "./input"
export * from "./label"
export * from "./tabs"
