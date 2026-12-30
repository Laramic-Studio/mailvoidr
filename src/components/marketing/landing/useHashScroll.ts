import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { prefersReducedMotion } from "@/lib/motion-preference";

/** Scrolls to the section named in the address (`/features#send`), also when arriving from another page. */
export function useHashScroll() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const go = (behavior: ScrollBehavior) => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior, block: "start" });
    const smooth = window.setTimeout(() => go(prefersReducedMotion() ? "auto" : "smooth"), 120);
    // A page still settling (fonts, pinned sections) can move the target, so land on it exactly, unless the reader has taken over.
    const settle = window.setTimeout(() => go("auto"), 1300);
    const cancel = () => window.clearTimeout(settle);
    const inputs = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    inputs.forEach((name) => window.addEventListener(name, cancel, { passive: true }));
    return () => {
      window.clearTimeout(smooth);
      cancel();
      inputs.forEach((name) => window.removeEventListener(name, cancel));
    };
  }, [pathname, hash, key]);
}
