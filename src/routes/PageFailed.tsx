/** Shown when a page's code could not be downloaded, mostly because the connection dropped. */
export function PageFailed() {
  return (
    <div role="alert" className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center text-foreground">
      <p>This page could not load. Check your connection and try again.</p>
      <button type="button" onClick={() => window.location.reload()} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
        Try again
      </button>
    </div>
  );
}
