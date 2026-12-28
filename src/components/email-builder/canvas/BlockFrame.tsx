import { useState } from 'react';
import { GripVertical } from 'lucide-react';
import { createBlock } from '@/lib/email-builder/blocks';
import { isBand } from '@/lib/email-builder/theme';
import type { Block, EmailTheme, Place } from '@/lib/email-builder/types';
import { cn } from '@/lib/utils';
import { blockLabel, partsOf } from '../blocks';
import { useBuilder } from '../builder-context';
import { BlockList } from './BlockList';
import { BlockMenu } from './BlockMenu';
import { ColumnsLayout, blockSpacing } from './ColumnsLayout';

/** Two rings, one dark and one light, so the outline shows on any colour. */
const RING = 'before:pointer-events-none before:absolute before:inset-y-0 before:rounded-lg before:transition-shadow before:duration-200 before:content-[\'\']';
const SELECTED = 'z-20 before:shadow-[0_0_0_1.5px_var(--email-ink),0_0_0_3px_var(--email-surface)]';
const HOVERED = 'hover:before:shadow-[0_0_0_1px_color-mix(in_srgb,var(--email-ink)_30%,transparent)]';

interface BlockFrameProps {
  block: Block;
  place: Place;
  theme: EmailTheme;
  isLast: boolean;
}

/** A block on the canvas: click to select, type to edit. */
export function BlockFrame({ block, place, theme, isLast }: BlockFrameProps) {
  const { selected, drag, select, replace } = useBuilder();
  const [menuOpen, setMenuOpen] = useState(false);
  const isSelected = selected?.id === block.id;
  const band = isBand(block);

  return (
    <div
      data-block-id={block.id}
      onPointerDown={(event) => {
        event.stopPropagation();
        if (!isSelected) select(block.id);
      }}
      style={blockSpacing(block, theme, { first: place.index === 0, last: isLast })}
      className={cn('relative transition-opacity duration-200', RING, band ? 'before:inset-x-0.5' : 'before:-inset-x-1.5', isSelected ? SELECTED : HOVERED, drag.dragging?.item.id === block.id && 'opacity-30')}
    >
      {isSelected && <DragHandle block={block} inside={band} />}
      <BlockContent block={block} place={place} theme={theme} onSlash={() => setMenuOpen(true)} />
      <BlockMenu open={menuOpen} onOpenChange={setMenuOpen} nested={Boolean(place.parentId)} onPick={(next) => replace(block.id, next)}>
        <span aria-hidden className="pointer-events-none absolute bottom-0 left-32 h-0 w-0" />
      </BlockMenu>
    </div>
  );
}

function BlockContent({ block, place, theme, onSlash }: { block: Block; place: Place; theme: EmailTheme; onSlash: () => void }) {
  const { device, focusId, patch, insert, remove } = useBuilder();

  if (block.type === 'columns') {
    return (
      <ColumnsLayout block={block} theme={theme} stacked={device === 'phone'}>
        {(column, inner) => <BlockList blocks={block.columns[column]} theme={inner} parentId={block.id} column={column} />}
      </ColumnsLayout>
    );
  }

  const { View } = partsOf(block.type);
  const editing = {
    focused: focusId === block.id,
    onChange: (values: Partial<Block>) => patch(block.id, values),
    onEnter: () => insert([createBlock('text')], { ...place, index: place.index + 1 }),
    onSlash,
    onEraseEmpty: () => remove(block.id),
  };
  return <View block={block} theme={theme} editing={editing} />;
}

function DragHandle({ block, inside }: { block: Block; inside: boolean }) {
  const { drag } = useBuilder();
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label="Drag to move"
      onPointerDown={(event) => {
        event.preventDefault();
        event.stopPropagation();
        drag.start(event, { id: block.id, label: blockLabel(block), icon: GripVertical, topLevelOnly: block.type === 'columns' });
      }}
      className={cn('absolute top-1/2 z-10 grid h-7 w-[22px] -translate-y-1/2 cursor-grab touch-none place-items-center rounded-full bg-[var(--email-ink)] text-[var(--email-surface)]', inside ? 'left-1.5' : '-left-[30px]', drag.dragging && 'opacity-0')}
    >
      <GripVertical className="h-3.5 w-3.5" />
    </button>
  );
}
