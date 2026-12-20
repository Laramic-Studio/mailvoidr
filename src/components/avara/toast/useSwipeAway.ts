import { useRef, type PointerEvent } from 'react';

const FAR_ENOUGH = 72;

/** Swipe sideways to dismiss, by touch or pen. A mouse has the close button. */
export function useSwipeAway(onDismiss: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const start = useRef<number | null>(null);

  const move = (dx: number, settle: boolean) => {
    const el = ref.current;
    if (!el) return;
    el.style.transition = settle ? '' : 'none';
    el.style.transform = dx ? `translateX(${dx}px)` : '';
    el.style.opacity = dx ? String(1 - Math.min(Math.abs(dx) / 220, 0.6)) : '';
  };

  return {
    ref,
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
      if (event.pointerType === 'mouse' || (event.target as Element).closest('button')) return;
      start.current = event.clientX;
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove: (event: PointerEvent) => {
      if (start.current !== null) move(event.clientX - start.current, false);
    },
    onPointerUp: (event: PointerEvent) => {
      if (start.current === null) return;
      const dx = event.clientX - start.current;
      start.current = null;
      const away = Math.abs(dx) > FAR_ENOUGH;
      move(away ? Math.sign(dx) * 320 : 0, true);
      if (away) onDismiss();
    },
    onPointerCancel: () => {
      start.current = null;
      move(0, true);
    },
  };
}
