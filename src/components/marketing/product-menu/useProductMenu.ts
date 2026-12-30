import { useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { useLocation } from "react-router-dom";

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
  const { pathname, hash } = useLocation();

  useEffect(() => setOpen(false), [pathname, hash]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return {
    open,
    panelId,
    close: () => setOpen(false),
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
