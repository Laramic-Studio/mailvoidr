import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { metaForPath } from "@/content/seo";
import { applyPageMeta } from "@/lib/seo";

/** Keeps the tab title, description and share tags in step with the current page. */
export function RouteMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = metaForPath(pathname);
    if (meta) applyPageMeta(meta);
  }, [pathname]);

  return null;
}
