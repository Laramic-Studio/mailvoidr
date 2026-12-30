import { useCallback, useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { useDismiss } from "@/hooks/useDismiss";

/** A click this soon after hovering means "open it", so it doesn't close what the hover just opened. */
const HOVER_CLICK_MS = 400;
const CLOSE_DELAY_MS = 160;

/**
 * Opens and closes the Product menu inside a navbar: on hover for mice, on click or Enter
 * for everyone. `navbar` goes on the element that holds both the button and the panel, so
 * the menu stays open while the pointer is anywhere on it.
 */
export function useProductMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const hoveredAt = useRef(0);
  const panelId = useId();
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, close, ref, buttonRef);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return {
    open,
    panelId,
    close,
    navbar: {
      ref,
      onPointerEnter: () => window.clearTimeout(timer.current),
      onPointerLeave: (e: ReactPointerEvent) => {
        if (e.pointerType === "mouse") timer.current = window.setTimeout(() => setOpen(false), CLOSE_DELAY_MS);
      },
    },
    button: {
      ref: buttonRef,
      "aria-expanded": open,
      "aria-controls": panelId,
      onPointerEnter: (e: ReactPointerEvent) => {
        if (e.pointerType !== "mouse" || open) return;
        hoveredAt.current = Date.now();
        setOpen(true);
      },
      onClick: () => setOpen((now) => !now || Date.now() - hoveredAt.current < HOVER_CLICK_MS),
    },
  };
}

export type ProductMenuState = ReturnType<typeof useProductMenu>;
