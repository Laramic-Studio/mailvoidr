import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Keeps the tab title, description and share tags in step with the current page.
 * The details cover every docs page, so they load on their own instead of holding back the
 * page. The first page already has its own tags in its HTML (scripts/seo-build.mjs).
 */
export function RouteMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    let left = false;
    void Promise.all([import("@/content/seo"), import("@/lib/seo")])
      .then(([{ metaForPath }, { applyPageMeta }]) => {
        const meta = left ? null : metaForPath(pathname);
        if (meta) applyPageMeta(meta);
      })
      .catch(() => undefined); // The page works without them; a missing file reloads the site.
    return () => {
      left = true;
    };
  }, [pathname]);

  return null;
}
