// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"
import { HealthCheck } from "../src/monitoring/health-check"

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it("renders app name and URL for named entries and supports plain string URLs", async () => {
  const fetchMock = vi.fn().mockResolvedValue({ ok: true })
  vi.stubGlobal("fetch", fetchMock)

  render(
    <HealthCheck
      remotes={[
        { name: "Host", url: "https://buffet.kadhar.dev" },
        "https://legacy.example.com",
      ]}
    />
  )

  await waitFor(() => {
    expect(screen.getByText("Host")).toBeTruthy()
  })

  expect(screen.getByText("https://buffet.kadhar.dev")).toBeTruthy()
  expect(screen.getAllByText("https://legacy.example.com")).toHaveLength(1)
  expect(fetchMock).toHaveBeenCalledWith("https://buffet.kadhar.dev/health", {
    method: "HEAD",
    cache: "no-store",
  })
  expect(fetchMock).toHaveBeenCalledWith("https://legacy.example.com/health", {
    method: "HEAD",
    cache: "no-store",
  })
})
