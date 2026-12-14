import type { RemoteErrorReport } from "@buffet/core"

// Receives the reports sendRemoteErrors() posts when a remote fails in a
// visitor's browser, and writes each one as a single JSON log line. On Vercel
// those lines show up in the project's logs, where you can search for
// "remote-error" or set up an alert on them.

const MAX_BODY = 4096

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.slice(0, max) : ""
}

export async function POST(request: Request) {
  const raw = await request.text()
  if (raw.length > MAX_BODY) return new Response(null, { status: 413 })

  let body: Partial<RemoteErrorReport>
  try {
    body = JSON.parse(raw)
  } catch {
    return new Response(null, { status: 400 })
  }

  // The body comes from the browser, so keep only the known fields, as short strings.
  const report = {
    remote: text(body.name, 64),
    phase: body.phase === "load" || body.phase === "render" ? body.phase : "unknown",
    message: text(body.message, 500),
    page: text(body.page, 200),
    time: text(body.time, 40),
  }
  if (!report.remote) return new Response(null, { status: 400 })

  console.error(JSON.stringify({ event: "remote-error", ...report }))
  return new Response(null, { status: 204 })
}
