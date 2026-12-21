import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const STOP_EVENTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

/** Scrolls to the URL's #section, or to the top when the page changes. */
export function useDocsScroll() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }

    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target) return;
    target.scrollIntoView();

    // Code blocks load late and push the section down, so hold position briefly
    // unless the reader starts scrolling.
    const observer = new ResizeObserver(() => target.scrollIntoView());
    if (target.parentElement) observer.observe(target.parentElement);
    const stop = () => {
      observer.disconnect();
      window.clearTimeout(timer);
      for (const type of STOP_EVENTS) window.removeEventListener(type, stop);
    };
    const timer = window.setTimeout(stop, 6000);
    for (const type of STOP_EVENTS) window.addEventListener(type, stop, { passive: true });
    return stop;
  }, [pathname, hash, key]);
}
