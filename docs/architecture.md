# Buffet Architecture

This document provides a deep dive into Buffet's microfront-end architecture.

## Overview

Buffet implements a **Host-Remote** pattern where independent applications are composed at runtime. This enables:

- Independent development and deployment
- Technology flexibility
- Team autonomy
- Scalable architecture

## Core Concepts

### 1. Host Application

The host is the main container that:
- Provides the shell (navigation, layout)
- Manages authentication
- Orchestrates remote loading
- Handles routing
- Shares global state

**Location**: `apps/host/`

### 2. Remote Applications

Remote apps are independent micro-frontends that:
- Can be developed separately
- Have their own dependencies
- Deploy independently
- Expose specific modules

**Locations**: `apps/dashboard/` (and `apps/shop/`, scaffolding for a future remote)

### Zones

A zone is a whole Next.js app that serves a set of paths on the host's domain. The host forwards those paths to it with a rewrite (`apps/host/next.config.mjs`), so users see one site. The blog is a zone: `apps/blog` serves `/blog`, with its assets under `/blog-static`. Moving between zones is a full page load, so shared links use `ZoneLink`; sign-in and the theme carry over because both apps run on one domain and keep them in localStorage.

**Location**: `apps/blog/`

### 3. Shared Packages

Common code shared across all apps:

- **@buffet/core**: Framework logic (loading, state, routing)
- **@buffet/shared-ui**: App shell and theme; `@buffet/shared-ui/ui` has the shadcn/ui components (Button, Card, ...) that the host and remotes share; `theme.css` maps the host's design tokens to Tailwind names
- **@buffet/shared-utils**: Utilities
- **@buffet/shared-types**: TypeScript types

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    Browser Window                        │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │           Host Application (Shell)              │    │
│  │  ┌──────────────────────────────────────────┐  │    │
│  │  │  Navigation, Auth, Global State          │  │    │
│  │  └──────────────────────────────────────────┘  │    │
│  │                                                 │    │
│  │  ┌──────────────────────────────────────────┐  │    │
│  │  │         Dynamic Content Area             │  │    │
│  │  │                                          │  │    │
│  │  │  ┌────────────────────────────────────┐ │  │    │
│  │  │  │  Remote App (Lazy Loaded)          │ │  │    │
│  │  │  │  - Dashboard                       │ │  │    │
│  │  │  │  - Shop                            │ │  │    │
│  │  │  │  - Blog                            │ │  │    │
│  │  │  └────────────────────────────────────┘ │  │    │
│  │  └──────────────────────────────────────────┘  │    │
│  └────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘

         ↓ Uses                    ↓ Uses
         
┌──────────────────┐      ┌──────────────────┐
│  Shared Packages │      │  Remote Servers  │
│  - Core          │      │  - Dashboard     │
│  - UI            │      │  - Shop          │
│  - Utils         │      │  - Blog          │
│  - Types         │      │                  │
└──────────────────┘      └──────────────────┘
```

## Communication Patterns

### 1. Shared State

Apps communicate via shared state:

```typescript
// In any micro-app
import { useSharedState } from '@buffet/core'

function MyComponent() {
  const [cart, setCart] = useSharedState('cart')
  
  return <div>Items: {cart.length}</div>
}
```

**Implementation**: Custom events + React Context

### 2. Cross-App Navigation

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

**Implementation**: Next.js router + event broadcasting

### 3. Authentication

Single authentication context:

```typescript
import { useAuth } from '@buffet/core'

function ProtectedPage() {
  const { user, isAuthenticated } = useAuth()
  
  if (!isAuthenticated) return <LoginPage />
  return <Dashboard user={user} />
}
```

**Implementation**: Shared auth provider + localStorage

## Loading Strategy

### 1. Initial Load

1. Host application loads
2. Shell renders (navigation, layout)
3. Route determines which remote to load
4. Remote app loads asynchronously

### 2. Lazy Loading

Remote apps use React.lazy:

```typescript
const DashboardApp = lazy(() => 
  import('dashboard/App')
)
```

### 3. Error Boundaries

Each remote has an error boundary:

```typescript
<RemoteAppBoundary name="dashboard">
  <Suspense fallback={<Loading />}>
    <DashboardApp />
  </Suspense>
</RemoteAppBoundary>
```

## Dependency Management

### Shared Dependencies

Common dependencies are shared:

```typescript
{
  shared: {
    react: { singleton: true },
    'react-dom': { singleton: true },
    next: { singleton: true }
  }
}
```

### Version Conflicts

Buffet handles version conflicts by:
1. Using singleton pattern for critical deps
2. Allowing multiple versions for non-critical deps
3. Warning on version mismatches

## Performance Optimization

### 1. Code Splitting

Each micro-app is a separate bundle:
- Reduces initial load time
- Enables parallel loading
- Improves caching

### 2. Caching Strategy

```
Host App (cached long-term)
  ↓
Remote Manifests (cached short-term)
  ↓
Remote Bundles (cached with hash)
```

### 3. Preloading

Critical remotes can be preloaded:

```typescript
<link rel="preload" href="dashboard/app.js" as="script" />
```

## Deployment Architecture

### Development

```
localhost:3000 (Host)
  ↓ loads from
localhost:3001 (Dashboard)
localhost:3002 (Shop)
localhost:3003 (Blog)
```

### Production

```
app.example.com (Host)
  ↓ loads the remote from
dashboard.example.com
  ↓ forwards /blog to
blog.example.com
```

Each can be deployed independently to Vercel, AWS, etc.

## Security Considerations

### 1. CORS

Remote apps must allow host origin:

```typescript
// next.config.js
headers: [
  {
    source: '/:path*',
    headers: [
      { key: 'Access-Control-Allow-Origin', value: 'https://app.example.com' }
    ]
  }
]
```

### 2. Content Security Policy

```typescript
Content-Security-Policy: 
  script-src 'self' dashboard.example.com shop.example.com;
```

### 3. Authentication

- Tokens shared via secure cookies
- HTTPS only in production
- Token refresh handled by host

## Monitoring

### 1. Health Checks

Each remote exposes `/health`:

```typescript
// app/health/route.ts
export async function GET() {
  return Response.json({ status: 'healthy' })
}
```

### 2. Performance Metrics

Track:
- Load times
- Bundle sizes
- Error rates
- User interactions

### 3. Error Tracking

Errors are isolated and reported. Each failure is a `buffet:remote-error` event with `{ name, phase, message, page, time, error }`, where `phase` is `"load"` when the remote's code never arrived and `"render"` when it threw while rendering:

```typescript
import { onRemoteError, sendRemoteErrors } from '@buffet/core'

// Do something with each failure yourself...
const stop = onRemoteError(({ name, phase, message }) => {
  console.warn(`${name} failed (${phase}): ${message}`)
})

// ...or post each one as JSON to an endpoint you log or alert on.
sendRemoteErrors({ endpoint: '/api/remote-errors', sampleRate: 1 })
```

The host does the second in `app/remote-error-reporter.tsx`, and `app/api/remote-errors/route.ts` writes one JSON log line per failure. For anything a remote's boundary doesn't catch, the host has `app/error.tsx` (keeps the header and navigation) and `app/global-error.tsx` (for when the root layout itself fails).

## Best Practices

1. **Keep remotes independent**: Minimize cross-dependencies
2. **Use shared packages**: For truly common code
3. **Version carefully**: Use semantic versioning
4. **Test integration**: E2E tests across apps
5. **Monitor performance**: Track load times
6. **Handle failures**: Graceful degradation
7. **Document APIs**: Clear contracts between apps

## Further Reading

- [Getting Started Guide](./getting-started.md)
- [API Reference](./api-reference.md)
- [Best Practices](./best-practices.md)
- [Troubleshooting](./troubleshooting.md)
```
