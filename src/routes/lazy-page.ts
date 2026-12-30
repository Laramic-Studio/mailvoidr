import { lazy, type ComponentType } from "react";
import { PageFailed } from "@/routes/PageFailed";

const KEY = "mailvoidr:reloaded-at";
const RECENT_MS = 60_000;

/** False when it already tried a moment ago, so a page that keeps failing never reloads in a loop. */
function reloadOnce(): boolean {
  const last = Number(sessionStorage.getItem(KEY) ?? 0);
  if (Date.now() - last < RECENT_MS) return false;
  sessionStorage.setItem(KEY, String(Date.now()));
  window.location.reload();
  return true;
}

/**
 * A page whose code loads when it is opened. A deploy replaces those files, so a tab opened
 * before it can ask for one that is gone: load the site again, which brings the new ones.
 */
export function lazyPage<P extends object>(load: () => Promise<{ default: ComponentType<P> }>) {
  return lazy<ComponentType<P>>(() =>
    load().catch((error: unknown) => {
      console.error("Could not load this page", error);
      // Still reloading: keep waiting instead of showing a message for a moment.
      return reloadOnce() ? new Promise<never>(() => undefined) : { default: PageFailed };
    }),
  );
}
