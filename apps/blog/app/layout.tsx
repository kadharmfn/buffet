import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import "./globals.css"
import { AuthProvider, SharedStateProvider } from "@buffet/core"
import { ThemeProvider, ZoneProvider } from "@buffet/shared-ui"

export const metadata: Metadata = {
  title: "Blog - Buffet",
  description: "Articles, tutorials, and deep dives on microfront-end architecture with Buffet.",
}

// The blog's own root layout, with the same providers as the host. Both apps
// run on one domain, so sign-in and the theme, which are kept in
// localStorage, carry over when a user moves between them.
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <ThemeProvider>
          <AuthProvider>
            <SharedStateProvider>
              <ZoneProvider zone="/blog">{children}</ZoneProvider>
            </SharedStateProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
