import { useEffect, type RefObject } from "react";
import { useLocation } from "react-router-dom";

/** Closes an open menu on Escape, on a press outside it, and when the page changes. */
export function useDismiss(open: boolean, close: () => void, menu: RefObject<HTMLElement>, button: RefObject<HTMLElement>) {
  const { pathname, hash } = useLocation();

  // eslint-disable-next-line react-hooks/exhaustive-deps -- only a change of page should close it here
  useEffect(() => close(), [pathname, hash]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Element;
      // A dropdown opened from inside the menu is drawn elsewhere on the page, but still belongs to it.
      if (menu.current?.contains(target) || target.closest?.("[data-radix-popper-content-wrapper]")) return;
      close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close, menu, button]);
}
