/** Where visitors usually go next. The same files as in pages.ts, so opening one is instant. */
const NEXT_PAGES = [
  () => import("@/pages/marketing/Pricing"),
  () => import("@/pages/marketing/Features"),
  () => import("@/pages/auth/Register"),
  () => import("@/pages/auth/Login"),
];

const WAIT_MS = 3000;

let warmed = false;

function savesData() {
  return (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
}

/** Fetches the likely next pages once this one has settled. Returns a function that cancels it. */
export function warmPages(): () => void {
  if (warmed || savesData()) return () => undefined;
  const timer = window.setTimeout(() => {
    warmed = true;
    for (const load of NEXT_PAGES) load().catch(() => undefined);
  }, WAIT_MS);
  return () => window.clearTimeout(timer);
}
