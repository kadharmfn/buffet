import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { AppShell, BUFFET_LINKS } from "@buffet/shared-ui"
import { CopyCommand } from "@/components/copy-command"

export const metadata: Metadata = {
  title: "Docs - Buffet",
  description: "Get started with Buffet, a microfront-end framework for Next.js: setup, how it works, package APIs and project status.",
}

const SECTIONS = [
  { id: "getting-started", label: "Getting started" },
  { id: "how-it-works", label: "How it works" },
  { id: "core", label: "@buffet/core" },
  { id: "shared-ui", label: "@buffet/shared-ui" },
  { id: "shared-utils", label: "@buffet/shared-utils" },
  { id: "events", label: "Events" },
  { id: "theming", label: "Theming" },
  { id: "status", label: "Project status" },
  { id: "contributing", label: "Contributing" },
]

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 space-y-4 border-t pt-10 first:border-t-0 first:pt-0">
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      {children}
    </section>
  )
}

function Code({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto rounded-lg border bg-muted/50 p-4 text-sm leading-relaxed">
      <code>{children}</code>
    </pre>
  )
}

function Api({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border p-4">
      <p className="font-mono text-sm font-semibold">{name}</p>
      <div className="mt-1 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </div>
  )
}

const p = "leading-relaxed text-muted-foreground"
const ic = "rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground"

export default function DocsPage() {
  return (
    <AppShell>
      <div className="container py-12 md:py-16">
        <div className="grid gap-12 lg:grid-cols-[13rem_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <nav aria-label="Docs" className="sticky top-24 space-y-1 text-sm">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Documentation</p>
              {SECTIONS.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="block rounded-md px-2 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  {section.label}
                </a>
              ))}
            </nav>
          </aside>

          <article className="min-w-0 max-w-3xl space-y-10">
            <header className="space-y-3">
              <p className="text-sm font-medium text-primary">Docs</p>
              <h1 className="text-4xl font-bold tracking-tight">Buffet documentation</h1>
              <p className="text-lg leading-relaxed text-muted-foreground">
                Buffet lets several Next.js apps feel like one product: one sign-in, shared state and a consistent shell.
                It&apos;s an early preview, so this page is clear about what works today and what&apos;s still being built.
              </p>
            </header>

            <aside className="rounded-lg border bg-muted/40 p-4 text-sm leading-relaxed">
              <p className="font-semibold">New to micro-frontends?</p>
              <p className="mt-1 text-muted-foreground">
                Buffet is the running example in <span className="font-medium text-foreground">Micro-Frontends with Next.js</span>, a
                free book written one chapter at a time. Start with{" "}
                <a href="https://kadhar.dev/blog/when-micro-frontends-are-worth-it" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  when micro-frontends are worth it
                </a>{" "}
                and{" "}
                <a href="https://kadhar.dev/blog/micro-frontends-host-remotes-shared-packages" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  host, remotes and shared packages
                </a>
                , see how this repo is built in{" "}
                <a href="https://kadhar.dev/blog/micro-frontends-monorepo-turborepo" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  setting up the monorepo
                </a>
                , see how the dashboard loads in{" "}
                <a href="https://kadhar.dev/blog/micro-frontends-load-remote-at-runtime" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  loading a remote at runtime
                </a>
                , learn what to share between apps in{" "}
                <a href="https://kadhar.dev/blog/micro-frontends-sharing-state" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  sharing state
                </a>
                , how one sign-in reaches every app in{" "}
                <a href="https://kadhar.dev/blog/micro-frontends-single-sign-on" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  one sign-in for every app
                </a>
                , how the apps share one look in{" "}
                <a href="https://kadhar.dev/blog/micro-frontends-design-system" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  a shared design system
                </a>
                , how each app ships on its own in{" "}
                <a href="https://kadhar.dev/blog/micro-frontends-deploy-vercel" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  deploying each app on Vercel
                </a>
                , how one URL is shared by several apps in{" "}
                <a href="https://kadhar.dev/blog/micro-frontends-routing" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  routing across apps
                </a>
                , what happens when one app goes down in{" "}
                <a href="https://kadhar.dev/blog/micro-frontends-failure-isolation" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  failure isolation and monitoring
                </a>
                , how the apps are tested together in{" "}
                <a href="https://kadhar.dev/blog/micro-frontends-testing" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  testing micro-frontends
                </a>
                , how a section moves out of the host one step at a time in{" "}
                <a href="https://kadhar.dev/blog/micro-frontends-migrate-monolith" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  moving a monolith over gradually
                </a>
                , or{" "}
                <a href="https://kadhar.dev/newsletter" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  get new chapters by email
                </a>
                .
              </p>
            </aside>

            <Section id="getting-started" title="Getting started">
              <p className={p}>You need a recent Node.js LTS release and npm.</p>
              <CopyCommand command="git clone https://github.com/kadharmfn/buffet.git && cd buffet && npm install && npm run dev" />
              <p className={p}>
                Open <span className={ic}>http://localhost:3000</span>. <span className={ic}>npm run dev</span> builds the
                shared packages first, then starts the host. Sign in on <Link href="/login" className="text-primary hover:underline">/login</Link>{" "}
                with any email and password to see shared sign-in and state across the Dashboard, Shop and Blog.
              </p>
              <Code>{`npm run dev        # start the host on :3000 (builds packages first)
npm run build      # build everything; unchanged parts come from cache
npm start          # serve the production build
npm run typecheck  # type-check every package and the host
npx turbo run build --filter=host   # one app and its packages`}</Code>
            </Section>

            <Section id="how-it-works" title="How it works">
              <p className={p}>A Buffet setup has three parts:</p>
              <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
                <li>
                  <span className="font-medium text-foreground">The host</span> is a Next.js app that owns the URL, the
                  shell and the providers for sign-in, state and routing. In this repo it lives in{" "}
                  <span className={ic}>apps/host</span>.
                </li>
                <li>
                  <span className="font-medium text-foreground">Shared packages</span> in <span className={ic}>packages/</span>{" "}
                  give every app the same hooks, components and helpers. npm workspaces link them locally.
                </li>
                <li>
                  <span className="font-medium text-foreground">Remotes</span> are apps that can be built and deployed on
                  their own, then loaded by the host at runtime. The Dashboard is one: it lives in{" "}
                  <span className={ic}>apps/dashboard</span>, and the host fetches it from its own URL when you open the
                  page. The Shop is still a page inside the host.
                </li>
                <li>
                  <span className="font-medium text-foreground">Zones</span> are whole Next.js apps the host forwards a
                  path to, on the same domain. The Blog is one: it lives in <span className={ic}>apps/blog</span>, and the
                  host rewrites <span className={ic}>/blog</span> to it. Links between zones use{" "}
                  <span className={ic}>ZoneLink</span> from <span className={ic}>@buffet/shared-ui</span>, which loads a new
                  page when the other app serves the path.
                </li>
              </ul>
              <p className={p}>Wrap the host once with the providers, then use the hooks anywhere:</p>
              <Code>{`// app/layout.tsx
import { AuthProvider, BuffetRouterProvider, SharedStateProvider } from "@buffet/core"

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <BuffetRouterProvider>
            <SharedStateProvider>{children}</SharedStateProvider>
          </BuffetRouterProvider>
        </AuthProvider>
      </body>
    </html>
  )
}`}</Code>
            </Section>

            <Section id="core" title="@buffet/core">
              <p className={p}>Providers and hooks that every app shares.</p>
              <div className="grid gap-3">
                <Api name="AuthProvider / useAuth()">
                  Returns <span className={ic}>user</span>, <span className={ic}>isAuthenticated</span>,{" "}
                  <span className={ic}>isLoading</span>, <span className={ic}>login(email, password)</span>,{" "}
                  <span className={ic}>signup(email, password, name)</span> and <span className={ic}>logout()</span>. The
                  demo stores a mock user in localStorage; replace the three functions with calls to your auth provider.
                  Signing in or out in one tab updates every other open tab.
                </Api>
                <Api name="SharedStateProvider / useSharedState(key)">
                  Works like <span className={ic}>useState</span> but shared by every app under the provider:{" "}
                  <span className={ic}>const [cart, setCart] = useSharedState(&quot;cart&quot;)</span>. Each update is also
                  broadcast as a <span className={ic}>buffet:state-change</span> event. The shape of each key is declared once in{" "}
                  <span className={ic}>SharedStateMap</span> from <span className={ic}>@buffet/shared-types</span> (and
                  can be extended via declaration merging), so the dashboard remote reads the Shop&apos;s cart with{" "}
                  <span className={ic}>useSharedState(&quot;cart&quot;)</span> and gets its type automatically.
                </Api>
                <Api name="BuffetRouterProvider / useBuffetRouter()">
                  <span className={ic}>push(path)</span>, <span className={ic}>replace(path)</span> and{" "}
                  <span className={ic}>back()</span>, wrapping the Next.js router and announcing each navigation as a{" "}
                  <span className={ic}>buffet:navigation</span> event so other apps can react.
                </Api>
                <Api name="BuffetLink">
                  A link for remotes: <span className={ic}>&lt;BuffetLink href=&quot;/shop&quot;&gt;</span> renders a real{" "}
                  <span className={ic}>&lt;a href&gt;</span>, so it can be opened in a new tab, and a plain click navigates
                  with the host&apos;s router instead of reloading the page.
                </Api>
                <Api name="useRemoteRoute()">
                  For a remote with a <span className={ic}>basePath</span> in its config, which owns every path under it.
                  Returns <span className={ic}>path</span> (the part after the base path,{" "}
                  <span className={ic}>&quot;/orders/1044&quot;</span> at <span className={ic}>/dashboard/orders/1044</span>),{" "}
                  <span className={ic}>href(to)</span> and <span className={ic}>push(to)</span>. The host claims the paths
                  with an optional catch-all route and renders the remote in that route&apos;s layout, so it stays mounted
                  while the user moves between its pages.
                </Api>
                <Api name="loadRemoteApp(config)">
                  Returns a component that loads a remote&apos;s entry module (<span className={ic}>config.module</span>{" "}
                  under <span className={ic}>config.url</span>) and optional stylesheet at runtime, with a timeout and
                  retries, inside a loading state and an error boundary. The remote gets the host&apos;s React and{" "}
                  <span className={ic}>@buffet/core</span> through a share scope. Remotes are configured in{" "}
                  <span className={ic}>buffet.config.ts</span>.
                </Api>
                <Api name="RemoteAppBoundary">
                  An error boundary for one app: if it crashes, the rest of the page keeps working and the user gets a retry
                  button. Errors are reported as <span className={ic}>buffet:remote-error</span> events.
                </Api>
                <Api name="onRemoteError() / sendRemoteErrors()">
                  A remote failure only shows the user a recovery message, so these tell the team.{" "}
                  <span className={ic}>onRemoteError(listener)</span> calls you for each failure with its remote&apos;s name, a{" "}
                  <span className={ic}>phase</span> (<span className={ic}>&quot;load&quot;</span> if the code never arrived,{" "}
                  <span className={ic}>&quot;render&quot;</span> if it threw) and the page.{" "}
                  <span className={ic}>sendRemoteErrors({`{ endpoint, sampleRate }`})</span> posts each one as JSON; the host
                  sends them to <span className={ic}>/api/remote-errors</span>, which writes one log line per failure.
                </Api>
                <Api name="HealthCheck / PerformanceMonitor">
                  Small components that poll each remote&apos;s <span className={ic}>/health</span> endpoint with a{" "}
                  <span className={ic}>HEAD</span> request and record load timings. A remote should respond with HTTP{" "}
                  <span className={ic}>200</span> at <span className={ic}>/health</span> (for example returning{" "}
                  <span className={ic}>{`{ status: "ok", app, version }`}</span> on <span className={ic}>GET</span> and{" "}
                  <span className={ic}>200</span> on <span className={ic}>HEAD</span>).
                </Api>
              </div>
            </Section>

            <Section id="shared-ui" title="@buffet/shared-ui">
              <p className={p}>The shell that makes separate apps look like one product.</p>
              <div className="grid gap-3">
                <Api name="AppShell">Header with logo, navigation and account menu, plus the footer. Wrap each page in it.</Api>
                <Api name="Navigation / UserMenu">
                  Used inside <span className={ic}>AppShell</span>; the account menu shows the signed-in user, theme choice and
                  log out.
                </Api>
                <Api name="ThemeProvider / useTheme()">
                  Light, dark or system theme, remembered across visits.
                </Api>
                <Api name="@buffet/shared-ui/ui">
                  The shadcn/ui components every app uses: <span className={ic}>Button</span>,{" "}
                  <span className={ic}>Card</span>, <span className={ic}>Badge</span>, <span className={ic}>Input</span>,{" "}
                  <span className={ic}>Label</span> and <span className={ic}>Tabs</span>. Free of Next.js imports, so a
                  remote built without Next can bundle them. A remote's Tailwind build must scan{" "}
                  <span className={ic}>packages/shared-ui/src/ui</span> too, or these components render unstyled.
                </Api>
                <Api name="theme.css">
                  Maps the host&apos;s CSS variables (<span className={ic}>--primary</span>,{" "}
                  <span className={ic}>--card</span>, ...) to Tailwind names. Remotes import it so{" "}
                  <span className={ic}>bg-card</span> means the same colour everywhere, in light and dark mode.
                </Api>
              </div>
            </Section>

            <Section id="shared-utils" title="@buffet/shared-utils">
              <p className={p}>Plain helpers with no React dependency:</p>
              <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
                <li>
                  <span className="font-medium text-foreground">Formatting:</span>{" "}
                  <span className={ic}>formatCurrency</span>, <span className={ic}>formatDate</span>,{" "}
                  <span className={ic}>formatNumber</span>, <span className={ic}>truncate</span>,{" "}
                  <span className={ic}>slugify</span>
                </li>
                <li>
                  <span className="font-medium text-foreground">Validation:</span> <span className={ic}>isEmail</span>,{" "}
                  <span className={ic}>isUrl</span>, <span className={ic}>isStrongPassword</span>,{" "}
                  <span className={ic}>validateRequired</span>, <span className={ic}>validateMinLength</span>,{" "}
                  <span className={ic}>validateMaxLength</span>
                </li>
                <li>
                  <span className="font-medium text-foreground">API:</span> <span className={ic}>fetchApi</span>,{" "}
                  <span className={ic}>buildQueryString</span>, <span className={ic}>ApiError</span>
                </li>
              </ul>
            </Section>

            <Section id="events" title="Events">
              <p className={p}>
                Apps can listen for these on <span className={ic}>window</span>, which works even for code outside React:
              </p>
              <div className="overflow-hidden rounded-lg border">
                <table className="w-full text-sm">
                  <tbody className="divide-y">
                    {[
                      ["buffet:auth-change", "Someone signed in, signed up or logged out, in this tab or another", "{ user, type, fromOtherTab? }"],
                      ["buffet:state-change", "A shared state value changed", "{ key, value }"],
                      ["buffet:navigation", "An app navigated with useBuffetRouter or BuffetLink (the back button doesn't send it)", "{ path, type }"],
                      ["buffet:remote-error", "An app failed to load or crashed inside its boundary", "{ name, phase, message, page, time, error }"],
                    ].map(([event, when, detail]) => (
                      <tr key={event}>
                        <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs font-semibold">{event}</td>
                        <td className="px-4 py-2.5 text-muted-foreground">{when}</td>
                        <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs text-muted-foreground">{detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Code>{`window.addEventListener("buffet:auth-change", (event) => {
  console.log("Signed in as", event.detail.user?.name)
})`}</Code>
            </Section>

            <Section id="theming" title="Theming">
              <p className={p}>
                The host defines its theme as CSS custom properties in <span className={ic}>app/globals.css</span>. Because
                custom properties inherit across Shadow DOM boundaries, remotes built with any framework can use them to
                match the host automatically. Dark mode works by toggling the <span className={ic}>dark</span> class on{" "}
                <span className={ic}>&lt;html&gt;</span>, which swaps the variable values—no extra JavaScript is needed
                in a remote.
              </p>
              <div className="overflow-hidden rounded-lg border">
                <table className="w-full text-sm">
                  <tbody className="divide-y">
                    {[
                      ["--background / --foreground", "Page background and default text color"],
                      ["--card / --card-foreground", "Card surfaces and text inside cards"],
                      ["--popover / --popover-foreground", "Popover, dropdown and tooltip surfaces"],
                      ["--primary / --primary-foreground", "Primary buttons, links and emphasis"],
                      ["--secondary / --secondary-foreground", "Secondary surfaces and controls"],
                      ["--muted / --muted-foreground", "Subtle backgrounds and subdued text"],
                      ["--accent / --accent-foreground", "Hovered or highlighted items"],
                      ["--destructive / --destructive-foreground", "Destructive actions and error states"],
                      ["--border / --input / --ring", "Default borders, form inputs and focus rings"],
                      ["--radius", "Base border radius (0.625rem by default)"],
                      ["--chart-1 … --chart-5", "Palette for chart series"],
                      ["--sidebar / --sidebar-*", "Sidebar surface, text, accents, border and focus ring"],
                    ].map(([variable, purpose]) => (
                      <tr key={variable}>
                        <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs font-semibold">{variable}</td>
                        <td className="px-4 py-2.5 text-muted-foreground">{purpose}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Code>{`.remote-card {
  background: var(--card);
  color: var(--card-foreground);
  border: 1px solid var(--border);
  border-radius: var(--radius);
}`}</Code>
            </Section>

            <Section id="status" title="Project status">
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  {
                    title: "Works today",
                    tone: "text-emerald-700 dark:text-emerald-400",
                    items: ["Shared sign-in (mock auth)", "Shared state and events", "Shared shell and theme", "A runtime-loaded remote (Dashboard)", "A separate app behind a route (Blog)", "Error boundaries with retry", "Monorepo build"],
                  },
                  {
                    title: "In progress",
                    tone: "text-amber-700 dark:text-amber-400",
                    items: ["The Shop as a remote", "Health checks and timings"],
                  },
                  {
                    title: "Planned",
                    tone: "text-muted-foreground",
                    items: ["Tests for the shared packages", "A buffet CLI for new apps", "Guides for real auth providers"],
                  },
                ].map((column) => (
                  <div key={column.title} className="rounded-lg border p-4">
                    <p className={`text-sm font-semibold ${column.tone}`}>{column.title}</p>
                    <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                      {column.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Section>

            <Section id="contributing" title="Contributing">
              <p className={p}>
                Buffet is MIT licensed and contributions are welcome: code, docs, bug reports and ideas. The{" "}
                <a href={BUFFET_LINKS.goodFirstIssues} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  good first issues
                </a>{" "}
                are small and self-contained, and the{" "}
                <a href={BUFFET_LINKS.contributing} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  contributing guide
                </a>{" "}
                explains the workflow. Comment on an issue before starting so two people don&apos;t build the same thing.
              </p>
            </Section>
          </article>
        </div>
      </div>
    </AppShell>
  )
}
