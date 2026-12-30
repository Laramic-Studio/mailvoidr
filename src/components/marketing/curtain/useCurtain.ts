import { useEffect, useRef, type FocusEvent } from "react";

/**
 * Pins the footer to the bottom of the screen behind the page, so the page lifts off it.
 * A footer taller than the screen is pinned by its top instead and then scrolls, so no
 * link is ever out of reach.
 */
export function useCurtain() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const pin = () => {
      el.style.bottom = `${Math.min(0, window.innerHeight - el.offsetHeight)}px`;
    };
    const ro = new ResizeObserver(pin);
    ro.observe(el);
    window.addEventListener("resize", pin);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", pin);
    };
  }, []);

  /** Tabbing to a link that the page still covers opens the curtain. */
  const onFocus = (e: FocusEvent) => {
    if (e.target.matches(":focus-visible")) window.scrollTo({ top: document.documentElement.scrollHeight });
  };

  return { ref, onFocus };
}
