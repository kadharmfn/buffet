"use client"

import { useEffect } from "react"
import { sendRemoteErrors } from "@buffet/core"
import config from "@/buffet.config"

// Sends every remote failure to /api/remote-errors, so a broken remote shows up
// in the logs even though the user only saw a recovery message.
export function RemoteErrorReporter() {
  useEffect(() => {
    if (!config.monitoring?.enabled) return
    return sendRemoteErrors({
      endpoint: config.monitoring.endpoint ?? "/api/remote-errors",
      sampleRate: config.monitoring.sampleRate,
    })
  }, [])
  return null
}
