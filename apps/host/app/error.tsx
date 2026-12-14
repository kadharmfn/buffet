"use client"

import Link from "next/link"
import { useEffect } from "react"
import { AlertCircle, ArrowLeft, RotateCw } from "lucide-react"
import { AppShell } from "@buffet/shared-ui"
import { Button } from "@buffet/shared-ui/ui"

// The last line of defence for a page. A remote's own boundary catches its
// failures first; this catches anything else that throws while a page renders,
// so the user gets the header, navigation and a way out instead of a blank screen.
export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  const digest = error instanceof Error && "digest" in error ? String(error.digest) : undefined

  return (
    <AppShell>
      <section className="container py-20 md:py-28" role="alert">
        <div className="mx-auto max-w-xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-muted/50 px-4 py-1.5 text-sm font-medium text-muted-foreground">
            <AlertCircle className="h-4 w-4 text-destructive" />
            Something went wrong
          </div>
          <h1 className="mb-4 text-4xl font-bold tracking-tight md:text-5xl">This page couldn&apos;t be served</h1>
          <p className="mb-8 text-lg text-muted-foreground">
            The rest of Buffet still works. Try the page again, or head back home.
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Button size="lg" onClick={() => retry()}>
              <RotateCw className="h-4 w-4" />
              Try again
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/">
                <ArrowLeft className="h-4 w-4" />
                Back to Home
              </Link>
            </Button>
          </div>
          {digest && <p className="mt-8 font-mono text-xs text-muted-foreground">Reference: {digest}</p>}
        </div>
      </section>
    </AppShell>
  )
}
