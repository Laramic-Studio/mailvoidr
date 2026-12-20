import { useCallback, useEffect, useRef, type FocusEvent, type PointerEvent } from "react";
import { prefersReducedMotion } from "@/components/marketing/landing/useSmoothScroll";

/* Adapted from Avara UI (https://avaraui.com), MIT License, © AlgorizeTech. */

const SETTLE = "cubic-bezier(0.22, 1, 0.36, 1)";
const SLIDE = `transform 280ms ${SETTLE}, width 280ms ${SETTLE}, height 280ms ${SETTLE}, opacity 150ms ease`;
const FADE = "opacity 150ms ease";

/** Each part rises out of a soft blur, one shortly after another. */
export function blurIn(parts: HTMLElement[], stagger = 28, delay = 0) {
  if (prefersReducedMotion()) return;
  parts.forEach((part, i) => {
    part.animate?.(
      [
        { opacity: 0, transform: "translateY(8px)", filter: "blur(6px)" },
        { opacity: 1, transform: "translateY(0)", filter: "blur(0px)" },
      ],
      { duration: 320, delay: delay + Math.min(i, 9) * stagger, easing: "cubic-bezier(0.215, 0.61, 0.355, 1)", fill: "backwards" },
    );
  });
}

/** Blurs an element in whenever `key` changes, but not the first time it shows. */
export function useSwapBlur<E extends HTMLElement>(key: unknown) {
  const ref = useRef<E>(null);
  const last = useRef(key);
  useEffect(() => {
    if (last.current === key) return;
    last.current = key;
    if (ref.current) blurIn([ref.current]);
  }, [key]);
  return ref;
}

/**
 * One highlight that slides between items as the pointer or keyboard focus moves.
 * Spread `containerProps` on a `relative` parent, mark each item `data-pill`, and
 * render an absolutely positioned, `opacity-0` span with `pillRef` in the parent.
 */
export function useHoverPill<C extends HTMLElement = HTMLElement>() {
  const pillRef = useRef<HTMLSpanElement>(null);
  const shown = useRef(false);

  const show = (item: HTMLElement, host: HTMLElement) => {
    const pill = pillRef.current;
    if (!pill) return;
    const a = item.getBoundingClientRect();
    const b = host.getBoundingClientRect();
    pill.style.transition = shown.current && !prefersReducedMotion() ? SLIDE : FADE;
    // Rects shrink inside a scaled ancestor (a menu zooming in); offsets do not.
    const scale = host.offsetWidth ? b.width / host.offsetWidth : 1;
    pill.style.transform = `translate(${(a.left - b.left) / scale + host.scrollLeft}px, ${(a.top - b.top) / scale + host.scrollTop}px)`;
    pill.style.width = `${item.offsetWidth}px`;
    pill.style.height = `${item.offsetHeight}px`;
    pill.style.opacity = "1";
    shown.current = true;
  };

  const hide = useCallback(() => {
    if (pillRef.current) {
      pillRef.current.style.transition = FADE;
      pillRef.current.style.opacity = "0";
    }
    shown.current = false;
  }, []);

  const containerProps = {
    onPointerOver: (e: PointerEvent<C>) => {
      const item = (e.target as Element).closest<HTMLElement>("[data-pill]");
      if (item && e.pointerType !== "touch") show(item, e.currentTarget);
    },
    onPointerLeave: hide,
    onFocus: (e: FocusEvent<C>) => {
      const item = (e.target as Element).closest<HTMLElement>("[data-pill]");
      if (item && e.target.matches(":focus-visible")) show(item, e.currentTarget);
    },
    onBlur: (e: FocusEvent<C>) => {
      if (!e.currentTarget.contains(e.relatedTarget)) hide();
    },
  };

  return { containerProps, pillRef, hide };
}
