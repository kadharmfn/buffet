# 🍽️ Buffet - Modern Microfront-end Architecture

<div align="center">
  <img src="apps/host/public/buffet-logo.svg" alt="Buffet logo" width="96" />
  <p><strong>A delightful microfront-end architecture framework for Next.js</strong></p>
  <p>Serve multiple independent applications together, harmoniously.</p>
  
  [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)](https://www.typescriptlang.org/)
  [![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org/)
  [![React](https://img.shields.io/badge/React-19-61DAFB)](https://react.dev/)
</div>

---

## 🎯 What is Buffet?

Buffet is a production-ready microfront-end architecture framework that enables you to build, deploy, and compose multiple independent Next.js applications into a unified user experience. Like a buffet offers variety and choice, this framework lets you serve different applications together seamlessly.

### Key Features

- 🏗️ **Independent Deployment** - Deploy micro-apps independently without affecting others
- 🔄 **Runtime Integration** - Compose applications at runtime, not build time
- 🎨 **Shared Design System** - Consistent UI/UX across all micro-apps
- 🔐 **Unified Authentication** - Single sign-on across all applications
- 📦 **Smart Code Sharing** - Share common dependencies efficiently
- 🚀 **Performance Optimized** - Lazy loading and intelligent caching
- 🛠️ **Developer Experience** - CLI tools and hot module replacement
- 📊 **Built-in Monitoring** - Track performance and errors across apps

---

## 📖 Learn the architecture

Buffet is the running example in **Micro-Frontends with Next.js**, a free book being written in the open, one chapter at a time:

1. [When micro-frontends are worth it (and when they're not)](https://kadhar.dev/blog/when-micro-frontends-are-worth-it)
2. [Host, remotes and shared packages: the anatomy of a micro-frontend app](https://kadhar.dev/blog/micro-frontends-host-remotes-shared-packages)
3. [Setting up the monorepo with npm workspaces and Turborepo](https://kadhar.dev/blog/micro-frontends-monorepo-turborepo)
4. [Loading a remote at runtime](https://kadhar.dev/blog/micro-frontends-load-remote-at-runtime)
5. [Sharing state between micro-frontends](https://kadhar.dev/blog/micro-frontends-sharing-state)
6. [One sign-in for every micro-frontend](https://kadhar.dev/blog/micro-frontends-single-sign-on)
7. [A shared design system for micro-frontends](https://kadhar.dev/blog/micro-frontends-design-system)
8. [Deploying each micro-frontend on Vercel](https://kadhar.dev/blog/micro-frontends-deploy-vercel)
9. [Routing across micro-frontends](https://kadhar.dev/blog/micro-frontends-routing)
10. [Failure isolation and monitoring](https://kadhar.dev/blog/micro-frontends-failure-isolation)
11. [Testing micro-frontends](https://kadhar.dev/blog/micro-frontends-testing)
12. [Moving a monolith over gradually](https://kadhar.dev/blog/micro-frontends-migrate-monolith)

New chapters by email: [kadhar.dev/newsletter](https://kadhar.dev/newsletter)

---

## 🏛️ Architecture Overview

Buffet uses a **Host-Remote** pattern where:

- **Host Application** (Shell) - The main container that orchestrates micro-apps
- **Remote Applications** - Independent micro-apps that can be loaded dynamically
- **Shared Libraries** - Common utilities, components, and configurations

```
┌─────────────────────────────────────────────────────────┐
│                    Host Application                      │
│  ┌─────────────────────────────────────────────────┐   │
│  │           Navigation & Layout Shell              │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │   Remote 1   │  │   Remote 2   │  │   Remote 3   │ │
│  │  Dashboard   │  │     Shop     │  │     Blog     │ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Shared: Auth, UI, Utils, State          │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- A recent Node.js LTS release and npm
- Basic knowledge of Next.js and React

### Run the demo

```bash
git clone https://github.com/kadharmfn/buffet.git
cd buffet
npm install
npm run dev
```

Open http://localhost:3000. `npm run dev` builds the shared packages first, then starts the demo host. Sign in on `/login` with any email and password (auth is mocked in the browser) to see the shared auth, state and user menu across the Dashboard, Shop and Blog sections.

`npm run build` and `npm start` work the same way for a production build.

### Project status

The **host** (`apps/host`) is a Next.js app that uses the shared packages: shared auth, shared state, routing helpers and a shared app shell.

The **Dashboard is a real remote** (`apps/dashboard`): it's built and deployed on its own, and the host loads it from its own URL at runtime. It uses the host's React and `@buffet/core` through a share scope, so it sees the same signed-in user. If it's down, only the dashboard area shows an error with "Try again"; the rest of the app keeps working. See [apps/dashboard/README.md](apps/dashboard/README.md).

The **Blog is its own Next.js app** (`apps/blog`), moved out of the host one step at a time. It's a different kind of split from the dashboard: not a remote loaded into the host's page, but a whole app the host forwards `/blog` to with a rewrite, on the same domain. See [Moving a route to its own app](#5-moving-a-route-to-its-own-app).

The Shop is still a page inside the host, and `apps/shop` is scaffolding. Turning it into a remote is a good contribution; see the [open issues](https://github.com/kadharmfn/buffet/issues).

### Project Structure

```
buffet/
├── apps/
│   ├── host/              # The demo host (Next.js App Router): home, dashboard, shop, login, docs
│   │   └── buffet.config.ts   # Remote app configuration
│   ├── dashboard/         # A remote: built on its own, loaded by the host at runtime
│   ├── blog/              # The blog as its own Next.js app, served under /blog
│   └── shop/              # Scaffolding for a future remote (no code yet)
├── packages/              # Shared packages
│   ├── buffet-core/       # Remote loading, shared state, routing, auth, monitoring
│   ├── shared-ui/         # App shell, theme, and the shared shadcn/ui components (/ui)
│   ├── shared-utils/      # API, formatting and validation helpers
│   └── shared-types/      # TypeScript definitions
├── docs/                  # Documentation
├── tools/cli/             # CLI (work in progress)
├── package.json           # npm workspaces, Turborepo and repo-wide scripts only
└── turbo.json             # Task graph and caching
```

---

## 📚 Core Concepts

### 1. Dynamic Remote Loading

The host loads a remote's entry module from the remote's own URL when the page opens, with `import()`:

```typescript
import { loadRemoteApp } from '@buffet/core'

const Dashboard = loadRemoteApp({
  name: 'dashboard',
  url: process.env.NEXT_PUBLIC_DASHBOARD_URL,  // where the remote is deployed
  scope: 'dashboard',
  module: './remote.js',                        // ES module with a component as its default export
  styles: './remote.css',                       // optional stylesheet, loaded first
  timeout: 5000,
  retries: 2,
})

// <Dashboard /> renders a loading state, then the remote, inside an error boundary.
```

React, react-dom and `@buffet/core` come from the host through a share scope, so there's one React on the page and the remote shares the host's sign-in and state.

### 2. Shared State Management

Use the built-in state bridge to share data between micro-apps:

```typescript
import { useSharedState } from '@buffet/core'

function MyComponent() {
  const [user, setUser] = useSharedState('user')
  return <div>Welcome, {user.name}</div>
}
```

### 3. Cross-App Navigation

The host owns the URL. Remotes link to other apps with `BuffetLink`, which renders a real `<a href>` and navigates with the host's router on a plain click, so nothing reloads:

```tsx
import { BuffetLink } from '@buffet/core'

<BuffetLink href="/shop">Go to the shop</BuffetLink>
```

A remote can also own every path under a base path. Give it a `basePath` in `buffet.config.ts`, and it reads its part of the URL with `useRemoteRoute()`:

```tsx
// buffet.config.ts: dashboard: { ..., basePath: '/dashboard' }
import { BuffetLink, useRemoteRoute } from '@buffet/core'

function Dashboard() {
  const { path, href } = useRemoteRoute() // at /dashboard/orders/1044, path is "/orders/1044"
  if (path === '/orders') return <OrderList />
  return <BuffetLink href={href('/orders')}>Orders</BuffetLink>
}
```

The host claims those paths with an optional catch-all route (`app/dashboard/[[...path]]/page.tsx`) and renders the remote in `app/dashboard/layout.tsx`, which stays mounted while the user moves between the remote's pages.

### 4. Shared Authentication

Single authentication context across all apps:

```typescript
import { useAuth } from '@buffet/core'

function ProtectedRoute({ children }) {
  const { user, isAuthenticated } = useAuth()
  
  if (!isAuthenticated) return <LoginPage />
  return children
}
```


### 5. Moving a route to its own app

A section of the host can move out into its own Next.js app without changing a URL. The blog moved this way, in three steps (explained in [Moving a monolith over gradually](https://kadhar.dev/blog/micro-frontends-migrate-monolith)):

1. **Copy it into its own app.** `apps/blog` serves its pages under `/blog`, its public files under `public/blog`, and its JavaScript and CSS under `/blog-static` (its `assetPrefix`), so nothing clashes with the host on one domain.
2. **Forward the route, behind a switch.** The host, built with `BLOG_URL`, rewrites `/blog` to the blog app before looking at its own pages (`apps/host/next.config.mjs`). While the host still had its copy, unsetting `BLOG_URL` and redeploying was the way back.
3. **Remove the host's copy** once the blog app is serving production. Now the blog app is the only blog; rolling back means redeploying an earlier host.

Links between the two apps must load a new page instead of navigating on the client, since neither app can render the other's pages. The shared navigation does this with `ZoneLink` from `@buffet/shared-ui`: a client-side link within the current app, a plain `<a>` to a path another app serves.

`BLOG_URL` defaults to `http://localhost:3003`, where `npm run dev` and the smoke tests serve the blog app. In production, set it on the host's project to the blog app's URL; it's read when the host is built, so it takes a redeploy to change.

---

## 🎨 Design System

Buffet includes a comprehensive design system built with:

- **Tailwind CSS v4** - Utility-first styling
- **shadcn/ui** - High-quality React components
- **Radix UI** - Accessible primitives
- **Lucide Icons** - Beautiful icon set

All micro-apps share the same design tokens for consistency.

---

## 🔧 Configuration

### Host Configuration

```typescript
// apps/host/buffet.config.ts
export default {
  remotes: {
    dashboard: {
      url: process.env.NEXT_PUBLIC_DASHBOARD_URL,
      scope: 'dashboard',
      module: './App'
    },
    shop: {
      url: process.env.NEXT_PUBLIC_SHOP_URL,
      scope: 'shop',
      module: './App'
    }
  },
  shared: {
    react: { singleton: true },
    'react-dom': { singleton: true }
  }
}
```

#### Runtime Remote Manifest

To change a remote's URL, module, or stylesheet without rebuilding the host, set `manifest` in `buffet.config.ts` (for example `manifest: '/remotes.json'` pointing to `apps/host/public/remotes.json`):

```json
{
  "dashboard": {
    "url": "https://dashboard-v2.example.com",
    "module": "./remote.js",
    "styles": "./remote.css"
  }
}
```

The host fetches the manifest once per session and merges it over `remotes`, keeping `buffet.config.ts` as the fallback if the manifest is missing or fails to load. You can also serve the manifest from a key-value store such as Vercel Global Config.

### Remote Configuration

```typescript
// apps/dashboard/buffet.config.ts
export default {
  name: 'dashboard',
  exposes: {
    './App': './src/app/page.tsx',
    './Navigation': './src/components/navigation.tsx'
  },
  shared: {
    react: { singleton: true },
    'react-dom': { singleton: true }
  }
}
```

#### Runtime Remote Manifest

To change a remote's URL, module, or stylesheet without rebuilding the host, set `manifest` in `buffet.config.ts` (for example `manifest: '/remotes.json'` pointing to `apps/host/public/remotes.json`):

```json
{
  "dashboard": {
    "url": "https://dashboard-v2.example.com",
    "module": "./remote.js",
    "styles": "./remote.css"
  }
}
```

The host fetches the manifest once per session and merges it over `remotes`, keeping `buffet.config.ts` as the fallback if the manifest is missing or fails to load. You can also serve the manifest from a key-value store such as Vercel Global Config.

---

## 🛠️ Commands

```bash
npm run dev        # start the host on :3000 (builds packages first)
npm run build      # build everything; unchanged parts come from cache
npm start          # serve the production build
npm run typecheck  # type-check every package and the host
npx turbo run build --filter=@buffet/core   # one package and its dependencies
```

A `buffet` CLI for scaffolding micro-apps is in progress in `tools/cli` and isn't published yet.

---

## 📊 Monitoring & Debugging

Buffet includes built-in tools for monitoring, explained step by step in [Failure isolation and monitoring](https://kadhar.dev/blog/micro-frontends-failure-isolation):

- **Performance Metrics** - Track load times and bundle sizes
- **Error Boundaries** - Isolate failures to specific micro-apps, with a "Try again" that really reloads the app
- **Error Reporting** - `onRemoteError` and `sendRemoteErrors` tell you when a remote fails to load or crashes; the host logs each failure via `/api/remote-errors`
- **Recovery Pages** - `app/error.tsx` keeps the header and navigation when a page fails; `app/global-error.tsx` covers the root layout
- **Dev Tools** - Browser extension for debugging
- **Health Checks** - Monitor remote app availability

---

## 🌐 Deployment

### Vercel Deployment (Recommended)

```bash
# Deploy host application
cd apps/host
vercel deploy --prod

# Deploy remote applications
cd apps/dashboard
vercel deploy --prod

# Deploy the blog app (Root Directory apps/blog)
cd apps/blog
vercel deploy --prod
```

### Environment Variables

```env
# Host Application
NEXT_PUBLIC_DASHBOARD_URL=https://dashboard.example.com
# Set at build time: the host forwards /blog to this app
BLOG_URL=https://blog.example.com
NEXT_PUBLIC_SHOP_URL=https://shop.example.com

# Shared
NEXT_PUBLIC_API_URL=https://api.example.com
```

---

## 🧪 Testing

```bash
npm test                          # unit tests (Vitest): core, host and the dashboard's contract
npm run build && npm run test:e2e # smoke tests (Playwright) across the built apps
```

The smoke tests in `e2e/` start the built host (on :3100), the built dashboard remote (on :3001) and the built blog app (on :3003), each on its own server, and check what only shows up when they run together: the pages load without console errors, signing in opens the dashboard loaded from the remote's server, the cart added in the Shop shows in the dashboard, the remote's own pages work from a deep link and with the back button, the blog is served by the blog app on the host's domain and moving between the two keeps you signed in, and with the remote offline the rest of the site keeps working, the failure is reported, and Try again recovers once it's back. CI runs both on every pull request. Run `npx playwright install chromium` once before the first run.

Why each kind of test exists, and what each one catches, is explained in [Testing micro-frontends](https://kadhar.dev/blog/micro-frontends-testing).

The same smoke tests also run against the live site after every production deploy of either app, and once a day (`.github/workflows/smoke-production.yml`). Each app goes live on its own, so production can pair a new remote with an old host; only a test against the deployed site sees that pairing. To run them against a deployment yourself:

```bash
E2E_BASE_URL=https://buffet.kadhar.dev E2E_REMOTE_URL=https://buffet-tan.vercel.app npm run test:e2e
```

---

## 📖 Documentation

- [Getting Started Guide](./docs/getting-started.md)
- [Architecture Deep Dive](./docs/architecture.md)
- [API Reference](./docs/api-reference.md)
- [Best Practices](./docs/best-practices.md)
- [Migration Guide](./docs/migration.md)
- [Troubleshooting](./docs/troubleshooting.md)

---

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](./CONTRIBUTING.md) for details.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

---

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Vercel for hosting and deployment tools
- The micro-frontend community for inspiration
- All contributors who make this project possible

---

## 🔗 Links

- [Documentation](https://buffet.kadhar.dev/docs)
- [Demo](https://buffet.kadhar.dev)
- [GitHub](https://github.com/kadharmfn/buffet)

---

<div align="center">
  <p>Made with ❤️ by the Buffet team</p>
  <p>⭐ Star us on GitHub if you find this useful!</p>
</div>
