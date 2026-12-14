/**
 * Reporting remote failures.
 *
 * When a remote fails, its boundary shows a recovery message and the rest of
 * the page keeps working. That is good for the user and bad for the team that
 * owns the remote: nothing on screen tells them it happened. Every failure is
 * therefore sent as a `buffet:remote-error` event on window, and
 * sendRemoteErrors() forwards those events to an endpoint you can log or alert on.
 */

export const REMOTE_ERROR_EVENT = "buffet:remote-error"

/**
 * "load": the remote's code never arrived (the server was down, timed out or
 * returned something that isn't a component).
 * "render": the code arrived but threw while rendering.
 */
export type RemoteErrorPhase = "load" | "render"

export interface RemoteErrorDetail {
  /** The remote's name from buffet.config.ts. */
  name: string
  phase: RemoteErrorPhase
  message: string
  /** The page the user was on. */
  page: string
  /** ISO timestamp. */
  time: string
  error: unknown
  errorInfo?: unknown
}

/** The JSON body sendRemoteErrors() posts: the detail without the raw error objects. */
export type RemoteErrorReport = Omit<RemoteErrorDetail, "error" | "errorInfo">

/** Thrown by the loader when a remote's code can't be loaded at all. */
export class RemoteLoadError extends Error {
  constructor(
    readonly remote: string,
    message: string,
  ) {
    super(message)
    this.name = "RemoteLoadError"
  }
}

export function reportRemoteError(name: string, error: unknown, errorInfo?: unknown) {
  if (typeof window === "undefined") return
  const detail: RemoteErrorDetail = {
    name,
    phase: error instanceof RemoteLoadError ? "load" : "render",
    message: error instanceof Error ? error.message : String(error),
    page: window.location.pathname,
    time: new Date().toISOString(),
    error,
    errorInfo,
  }
  window.dispatchEvent(new CustomEvent(REMOTE_ERROR_EVENT, { detail }))
}

/** Calls listener for every remote failure. Returns a function that stops listening. */
export function onRemoteError(listener: (detail: RemoteErrorDetail) => void) {
  const handle = (event: Event) => listener((event as CustomEvent<RemoteErrorDetail>).detail)
  window.addEventListener(REMOTE_ERROR_EVENT, handle)
  return () => window.removeEventListener(REMOTE_ERROR_EVENT, handle)
}

export interface SendRemoteErrorsOptions {
  /** Where to POST each report as JSON. */
  endpoint: string
  /** Share of reports to send, from 0 to 1. Defaults to 1 (all of them). */
  sampleRate?: number
}

/**
 * Posts each remote failure to endpoint as a RemoteErrorReport. Uses
 * sendBeacon when it can, so a report still goes out if the user leaves the
 * page right after the failure. Returns a function that stops sending.
 */
export function sendRemoteErrors({ endpoint, sampleRate = 1 }: SendRemoteErrorsOptions) {
  return onRemoteError(({ error: _error, errorInfo: _errorInfo, ...report }) => {
    if (Math.random() >= sampleRate) return
    const body = JSON.stringify(report satisfies RemoteErrorReport)
    const sent = typeof navigator.sendBeacon === "function" && navigator.sendBeacon(endpoint, new Blob([body], { type: "application/json" }))
    if (!sent) {
      fetch(endpoint, { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true }).catch(
        () => {},
      )
    }
  })
}
