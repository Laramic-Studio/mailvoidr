// Kept apart from useSmoothScroll: the dashboard asks these too, and must not download the scroll library for it.

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isDesktopPointer() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(min-width: 1024px)").matches &&
    !window.matchMedia("(hover: none)").matches
  );
}
