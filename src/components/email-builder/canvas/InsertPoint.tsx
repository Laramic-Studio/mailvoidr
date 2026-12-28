import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Place } from '@/lib/email-builder/types';
import { cn } from '@/lib/utils';
import { useBuilder } from '../builder-context';
import { BlockMenu } from './BlockMenu';

const samePlace = (a: Place | null | undefined, b: Place) => a?.parentId === b.parentId && a.column === b.column && a.index === b.index;

/** The gap between two blocks: a "+" on hover, and a line while something is dragged over it. */
export function InsertPoint({ place, alwaysShown = false }: { place: Place; alwaysShown?: boolean }) {
  const { insert, drag } = useBuilder();
  const [open, setOpen] = useState(false);
  const dragging = drag.dragging !== null;
  const landing = dragging && samePlace(drag.dragging.place, place);
  const shown = open || alwaysShown;

  return (
    <div className={cn('group/insert relative z-10 h-0', dragging && 'pointer-events-none')}>
      <div className="absolute inset-x-0 -top-2 flex h-4 items-center justify-center">
        <span
          aria-hidden
          className={cn(
            'absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-full bg-[var(--email-ink)] transition-opacity duration-200',
            landing ? 'h-[3px] opacity-100' : 'h-px opacity-0',
            !dragging && (open ? 'opacity-40' : 'group-hover/insert:opacity-40'),
          )}
        />
        <BlockMenu open={open} onOpenChange={setOpen} nested={Boolean(place.parentId)} onPick={(block) => insert([block], place)}>
          <button
            type="button"
            aria-label="Add a block here"
            className={cn(
              'relative grid h-6 w-6 place-items-center rounded-full bg-[var(--email-ink)] text-[var(--email-surface)] outline-none transition-[opacity,transform] duration-200 focus-visible:scale-100 focus-visible:opacity-100 group-hover/insert:scale-100 group-hover/insert:opacity-100',
              shown ? 'scale-100 opacity-100' : 'scale-75 opacity-0',
              dragging && 'invisible',
            )}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </BlockMenu>
      </div>
    </div>
  );
}
