import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * Starts every new page at the top. BrowserRouter has no scroll restoration of its own, so
 * without this a link from the footer opened the next page at the old scroll position.
 * Leaves alone links to a section (`#id`, handled by useHashScroll / useDocsScroll) and
 * Back/Forward, where the browser puts you back where you were.
 * A layout effect, so it runs before the page paints and before Lenis starts on the new page.
 */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    if (hash || navigationType === "POP") return;
    window.scrollTo(0, 0);
  }, [pathname, hash, navigationType]);

  return null;
}
