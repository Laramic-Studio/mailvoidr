import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { Block, Place } from '@/lib/email-builder/types';

/** What is being dragged: a block already in the email (`id`), or something new (`create`). */
export interface DragItem {
  label: string;
  icon: LucideIcon;
  id?: string;
  create?: () => Block[];
  /** Holds columns, so it can only land at the top level. */
  topLevelOnly?: boolean;
}

interface Dragging {
  item: DragItem;
  x: number;
  y: number;
  place: Place | null;
}

const START_AFTER = 5;
const SCROLL_ZONE = 70;

/** The gap under the pointer. Lists carry `data-drop-list`, blocks carry `data-block-id`. */
function placeUnder(x: number, y: number, item: DragItem): Place | null {
  let list = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-drop-list]') ?? null;
  const own = item.id ? list?.closest(`[data-block-id="${item.id}"]`) : null;
  if (list?.dataset.parent && (item.topLevelOnly || own)) list = list.parentElement?.closest<HTMLElement>('[data-drop-list]') ?? null;
  if (!list) return null;

  const blocks = [...list.querySelectorAll<HTMLElement>('[data-block-id]')].filter((node) => node.parentElement?.closest('[data-drop-list]') === list);
  const before = blocks.findIndex((node) => {
    const box = node.getBoundingClientRect();
    return y < box.top + box.height / 2;
  });
  return { parentId: list.dataset.parent || null, column: Number(list.dataset.column ?? 0), index: before < 0 ? blocks.length : before };
}

/** Drag with a mouse, pen or finger. `onDrop` gets the gap the block was let go over. */
export function useBlockDrag(onDrop: (item: DragItem, place: Place) => void) {
  const [dragging, setDragging] = useState<Dragging | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const dropRef = useRef(onDrop);
  const stopRef = useRef<(() => void) | null>(null);
  dropRef.current = onDrop;

  useEffect(() => () => stopRef.current?.(), []);

  const start = useCallback((event: ReactPointerEvent, item: DragItem) => {
    if (event.button !== 0) return;
    const from = { x: event.clientX, y: event.clientY };
    let current: Dragging | null = null;
    let frame = 0;

    const update = (x: number, y: number) => {
      current = { item, x, y, place: placeUnder(x, y, item) };
      setDragging(current);
    };
    const scroll = () => {
      const area = scrollRef.current;
      if (area && current) {
        const box = area.getBoundingClientRect();
        const by = current.y < box.top + SCROLL_ZONE ? -9 : current.y > box.bottom - SCROLL_ZONE ? 9 : 0;
        if (by) {
          area.scrollTop += by;
          update(current.x, current.y);
        }
      }
      frame = requestAnimationFrame(scroll);
    };
    const onMove = (e: PointerEvent) => {
      if (!current && Math.hypot(e.clientX - from.x, e.clientY - from.y) < START_AFTER) return;
      if (!current) {
        frame = requestAnimationFrame(scroll);
        document.body.style.userSelect = 'none';
      }
      update(e.clientX, e.clientY);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      document.body.style.userSelect = '';
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', stop);
      window.removeEventListener('keydown', onKey, true);
      stopRef.current = null;
      setDragging(null);
    };
    const onUp = () => {
      const place = current?.place;
      stop();
      if (place) dropRef.current(item, place);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      stop();
    };

    stopRef.current?.();
    stopRef.current = stop;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', stop);
    window.addEventListener('keydown', onKey, true);
  }, []);

  return { dragging, start, scrollRef };
}

export type BlockDrag = ReturnType<typeof useBlockDrag>;
