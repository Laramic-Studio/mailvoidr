/** Shown while a page's code is on its way. Plain on purpose: it is usually gone before anyone sees it. */
export function PageLoading() {
  return <div aria-busy="true" className="min-h-screen bg-background" />;
}
