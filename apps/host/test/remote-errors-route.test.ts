import { afterEach, expect, it, vi } from "vitest"
import { POST } from "../app/api/remote-errors/route"

afterEach(() => vi.restoreAllMocks())

function post(body: string) {
  return POST(new Request("http://localhost/api/remote-errors", { method: "POST", body }))
}

it("logs a report as one JSON line with only the known fields", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {})
  const res = await post(
    JSON.stringify({ name: "dashboard", phase: "load", message: "isn't reachable", page: "/dashboard", time: "t", extra: "x" }),
  )

  expect(res.status).toBe(204)
  expect(JSON.parse(log.mock.calls[0][0])).toEqual({
    event: "remote-error",
    remote: "dashboard",
    phase: "load",
    message: "isn't reachable",
    page: "/dashboard",
    time: "t",
  })
})

it("rejects bodies that aren't a report", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {})
  expect((await post("not json")).status).toBe(400)
  expect((await post(JSON.stringify({ phase: "load" }))).status).toBe(400)
  expect((await post("x".repeat(5000))).status).toBe(413)
  expect(log).not.toHaveBeenCalled()
})
