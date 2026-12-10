"use client"

import { useState, useEffect } from "react"
import type { HealthStatus } from "../types"

export type HealthCheckRemote = string | { name: string; url: string }

interface HealthCheckEntry extends HealthStatus {
  url: string
}

/**
 * Health check component for monitoring remote apps
 */
export function HealthCheck({ remotes }: { remotes: HealthCheckRemote[] }) {
  const [statuses, setStatuses] = useState<Record<string, HealthCheckEntry>>({})

  useEffect(() => {
    const checkHealth = async () => {
      const results: Record<string, HealthCheckEntry> = {}

      for (const remote of remotes) {
        const name = typeof remote === "string" ? remote : remote.name
        const url = typeof remote === "string" ? remote : remote.url
        const startTime = Date.now()
        try {
          // In production, this would ping the remote app's health endpoint
          const response = await fetch(`${url}/health`, {
            method: "HEAD",
            cache: "no-store",
          }).catch(() => null)

          const latency = Date.now() - startTime

          results[url] = {
            name,
            url,
            status: response?.ok ? "healthy" : "down",
            latency,
            lastCheck: new Date(),
          }
        } catch (error) {
          results[url] = {
            name,
            url,
            status: "down",
            latency: Date.now() - startTime,
            lastCheck: new Date(),
            error: error instanceof Error ? error.message : "Unknown error",
          }
        }
      }

      setStatuses(results)
    }

    checkHealth()
    const interval = setInterval(checkHealth, 30000) // Check every 30s

    return () => clearInterval(interval)
  }, [remotes])

  return (
    <div className="space-y-2">
      {Object.values(statuses).map((status) => (
        <div key={status.url} className="flex items-center justify-between p-3 bg-card rounded-lg border">
          <div className="flex items-center gap-3">
            <div
              className={`w-2 h-2 rounded-full ${
                status.status === "healthy"
                  ? "bg-green-500"
                  : status.status === "degraded"
                    ? "bg-yellow-500"
                    : "bg-red-500"
              }`}
            />
            <div>
              <div className="font-semibold">{status.name}</div>
              {status.url !== status.name && (
                <div className="text-xs text-muted-foreground">{status.url}</div>
              )}
            </div>
          </div>
          <span className="text-sm text-muted-foreground">{status.latency}ms</span>
        </div>
      ))}
    </div>
  )
}
