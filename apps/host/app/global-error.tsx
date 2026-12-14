"use client"

import "./globals.css"

// Shown only when the root layout itself fails, which takes the header and
// navigation with it. It replaces the whole document, so it brings its own
// <html> and <body> and keeps to plain markup.
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body className="font-sans">
        <title>Something went wrong - Buffet</title>
        <main className="flex min-h-screen items-center justify-center p-8" role="alert">
          <div className="max-w-md text-center">
            <h1 className="mb-3 text-3xl font-bold tracking-tight">Buffet couldn&apos;t load</h1>
            <p className="mb-6 text-muted-foreground">Something went wrong on our side. Try again in a moment.</p>
            <button
              onClick={() => retry()}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Try again
            </button>
          </div>
        </main>
      </body>
    </html>
  )
}
