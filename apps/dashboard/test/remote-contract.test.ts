import { execFileSync } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { createShareScope, SHARE_SCOPE_KEY, SHARED_DEPENDENCIES } from "@buffet/core"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

const dashboardDir = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const distDir = resolve(dashboardDir, "dist")
const remoteJsPath = resolve(distDir, "remote.js")
const remoteCssPath = resolve(distDir, "remote.css")

function extractSharedReads(code: string): string[] {
  const names = new Set<string>()
  const scopeVars = code.matchAll(/(?:var|let|const)\s+(\w+)\s*=\s*globalThis\.__BUFFET_SHARED__/g)
  for (const [, varName] of scopeVars) {
    const bracketReads = code.matchAll(new RegExp(`\\b${varName}\\[(["'])([^"']+)\\1\\]`, "g"))
    for (const [, , dep] of bracketReads) names.add(dep)
    const dotReads = code.matchAll(new RegExp(`\\b${varName}\\.([a-zA-Z0-9_$]+)`, "g"))
    for (const [, dep] of dotReads) names.add(dep)
  }
  return [...names]
}

describe("dashboard remote build contract", () => {
  let bundle = ""

  beforeAll(() => {
    execFileSync("node", ["build.mjs"], { cwd: dashboardDir, stdio: "pipe" })
    bundle = readFileSync(remoteJsPath, "utf8")
  }, 30_000)

  afterAll(() => {
    delete (globalThis as Record<string, unknown>)[SHARE_SCOPE_KEY]
  })

  it("emits remote.js and remote.css with no remaining import statements", () => {
    expect(existsSync(remoteJsPath)).toBe(true)
    expect(existsSync(remoteCssPath)).toBe(true)
    expect(bundle).not.toMatch(/(?:^|[;\n])\s*import(?:\s+[\w*{]|\s*["'])/m)
  })

  it("only reads dependencies from the share scope that the host actually shares", () => {
    const requested = extractSharedReads(bundle)
    expect(requested.length).toBeGreaterThan(0)
    for (const dep of requested) {
      expect(SHARED_DEPENDENCIES).toContain(dep)
    }
  })

  it("exports a component function as default when loaded with the host share scope", async () => {
    const accessed = new Set<string>()
    const shareScope = createShareScope()
    ;(globalThis as Record<string, unknown>)[SHARE_SCOPE_KEY] = new Proxy(shareScope, {
      get(target, prop, receiver) {
        if (typeof prop === "string") accessed.add(prop)
        return Reflect.get(target, prop, receiver)
      },
    })

    const mod = await import(`${pathToFileURL(remoteJsPath).href}?t=${Date.now()}`)
    expect(typeof mod.default).toBe("function")
    expect(accessed.size).toBeGreaterThan(0)
    for (const dep of accessed) {
      expect(SHARED_DEPENDENCIES).toContain(dep)
    }
  })
})
