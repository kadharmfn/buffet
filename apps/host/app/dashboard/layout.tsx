import type { Metadata } from "next"
import type { ReactNode } from "react"
import { DashboardRemote } from "./dashboard-remote"

export const metadata: Metadata = {
  title: "Dashboard - Buffet",
  description: "Real-time analytics, metrics, and runtime remote status in the Buffet dashboard.",
}

// A layout stays mounted when only the path below it changes, while the page
// under it is replaced. Rendering the remote here keeps it (and its state)
// mounted as the user moves between the dashboard's pages.
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <DashboardRemote />
      {children}
    </>
  )
}
