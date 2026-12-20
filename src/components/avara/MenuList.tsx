import { useLayoutEffect, useRef, type ReactNode } from "react";
import { blurIn, useHoverPill } from "./motion";

/** Holds menu items marked `data-pill`: they blur in one after another, and one highlight slides between them. Adapted from Avara UI (MIT). */
export function MenuList({ children }: { children: ReactNode }) {
  const listRef = useRef<HTMLDivElement>(null);
  const { containerProps, pillRef } = useHoverPill<HTMLDivElement>();

  useLayoutEffect(() => {
    // The parts inside each row move, not the row, so the highlight never measures a moving target.
    const parts = Array.from(listRef.current?.querySelectorAll<HTMLElement>("[data-pill] > *") ?? []);
    blurIn(parts, 24, 50);
  }, []);

  return (
    <div ref={listRef} {...containerProps} className="relative">
      <span ref={pillRef} aria-hidden className="pointer-events-none absolute left-0 top-0 rounded-[1rem] bg-foreground/[0.06] opacity-0" />
      {children}
    </div>
  );
}
