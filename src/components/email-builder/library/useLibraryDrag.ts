import type { PointerEvent } from 'react';
import type { DragItem } from '@/hooks/email-builder/useBlockDrag';
import { useBuilder } from '../builder-context';

/** Starts dragging something new. Fingers scroll the list instead, and add with a tap. */
export function useLibraryDrag(item: DragItem) {
  const { drag } = useBuilder();
  return (event: PointerEvent) => {
    if (event.pointerType !== 'touch') drag.start(event, item);
  };
}
