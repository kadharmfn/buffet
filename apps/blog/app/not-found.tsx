import { AppShell } from "@buffet/shared-ui"
import { Button } from "@buffet/shared-ui/ui"

export default function NotFound() {
  return (
    <AppShell>
      <div className="container flex flex-col items-center py-24 text-center">
        <h1 className="mb-3 text-3xl font-bold">Post not found</h1>
        <p className="mb-8 text-muted-foreground">This article doesn&apos;t exist, or it has moved.</p>
        <Button asChild>
          <a href="/blog">Back to the blog</a>
        </Button>
      </div>
    </AppShell>
  )
}
