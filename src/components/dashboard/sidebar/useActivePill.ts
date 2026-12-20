import { useEffect, useLayoutEffect, useRef, useState } from "react";

// Each page draws its own layout, so these carry over from one page to the next.
let lastTop: number | null = null;
let lastScroll = 0;

/**
 * Keeps one raised pill behind the current page's link, sliding there from the
 * previous page's link, and keeps the list scrolled where the reader left it.
 */
export function useActivePill(signature: string) {
  const navRef = useRef<HTMLElement>(null);
  const [top, setTop] = useState(lastTop);

  useLayoutEffect(() => {
    if (navRef.current) navRef.current.scrollTop = lastScroll;
  }, []);

  useEffect(() => {
    const active = navRef.current?.querySelector<HTMLElement>('[aria-current="page"]');
    // Drawn but hidden, as the desktop sidebar is on phones: nothing to measure.
    if (active && active.offsetParent === null) return;
    const next = active?.offsetTop ?? null;
    active?.scrollIntoView?.({ block: "nearest" });
    lastTop = next;
    // A frame later, so the pill is first painted at the old place and then moves.
    const frame = requestAnimationFrame(() => setTop(next));
    return () => cancelAnimationFrame(frame);
  }, [signature]);

  // The plan card below arrives late and shortens the list, which can cover the current page.
  useEffect(() => {
    const nav = navRef.current;
    if (!nav || typeof ResizeObserver === "undefined") return;
    let height = nav.clientHeight;
    const observer = new ResizeObserver(() => {
      if (nav.clientHeight < height) nav.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest" });
      height = nav.clientHeight;
    });
    observer.observe(nav);
    return () => observer.disconnect();
  }, []);

  const onScroll = () => {
    lastScroll = navRef.current?.scrollTop ?? 0;
  };

  return { navRef, top, onScroll };
}
