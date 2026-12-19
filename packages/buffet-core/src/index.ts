/**
 * @buffet/core
 * Core framework for Buffet microfront-end architecture
 */

export {
  loadRemoteApp,
  SHARE_SCOPE_KEY,
  SHARED_DEPENDENCIES,
  createShareScope,
} from "./loader/remote-loader"
export { useSharedState, SharedStateProvider } from "./state/shared-state"
export { createSharedStateStore, type SharedStateStore } from "./state/shared-state-store"
export { useBuffetRouter, BuffetRouterProvider, BuffetLink } from "./router/buffet-router"
export { useRemoteRoute, RemoteRouteProvider } from "./router/remote-route"
export { useAuth, AuthProvider } from "./auth/auth-provider"
export { RemoteAppBoundary } from "./components/remote-app-boundary"
export { HealthCheck } from "./monitoring/health-check"
export {
  REMOTE_ERROR_EVENT,
  RemoteLoadError,
  reportRemoteError,
  onRemoteError,
  sendRemoteErrors,
} from "./monitoring/remote-errors"
export type {
  RemoteErrorPhase,
  RemoteErrorDetail,
  RemoteErrorReport,
  SendRemoteErrorsOptions,
} from "./monitoring/remote-errors"
export { PerformanceMonitor } from "./monitoring/performance-monitor"

export type {
  RemoteAppConfig,
  BuffetConfig,
  SharedDependencyConfig,
  MonitoringConfig,
  AuthConfig,
  HealthStatus,
  RemoteAppMetadata,
  LoadRemoteOptions,
} from "./types"
