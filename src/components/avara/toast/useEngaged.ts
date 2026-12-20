import { useEffect, useRef, useState, type FocusEvent, type PointerEvent } from 'react';

/** Whether someone is at the stack, by mouse, keyboard or touch. It opens the pile and stops the clocks. */
export function useEngaged() {
  const ref = useRef<HTMLElement>(null);
  const [pointer, setPointer] = useState(false);
  const [focus, setFocus] = useState(false);

  // A touch has no hover: a tap opens the pile, a tap elsewhere closes it.
  useEffect(() => {
    if (!pointer) return;
    const away = (event: globalThis.PointerEvent) => {
      if (event.pointerType !== 'mouse' && !ref.current?.contains(event.target as Node)) setPointer(false);
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [pointer]);

  return {
    engaged: pointer || focus,
    /** For when a toast closes under the keyboard: a removed button sends no blur. */
    releaseFocus: () => setFocus(false),
    /** For when the stack empties: an element that goes away sends no leave or blur. */
    reset: () => {
      setPointer(false);
      setFocus(false);
    },
    props: {
      ref,
      onPointerEnter: (event: PointerEvent) => event.pointerType === 'mouse' && setPointer(true),
      onPointerLeave: (event: PointerEvent) => event.pointerType === 'mouse' && setPointer(false),
      onPointerDown: (event: PointerEvent) => event.pointerType !== 'mouse' && setPointer(true),
      // A mouse click focuses too, but only keyboard focus should hold the pile open.
      onFocusCapture: (event: FocusEvent) => event.target.matches(':focus-visible') && setFocus(true),
      onBlurCapture: (event: FocusEvent) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocus(false);
      },
    },
  };
}
