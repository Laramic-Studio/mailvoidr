import { Fragment } from 'react';
import type { Block, EmailTheme } from '@/lib/email-builder/types';
import { BlockFrame } from './BlockFrame';
import { InsertPoint } from './InsertPoint';

interface BlockListProps {
  blocks: Block[];
  theme: EmailTheme;
  /** Set for a list inside one column of a columns block. */
  parentId?: string | null;
  column?: number;
}

/** Blocks with a place to add one before, between and after them. `useBlockDrag` reads the data attributes. */
export function BlockList({ blocks, theme, parentId = null, column = 0 }: BlockListProps) {
  const at = (index: number) => ({ parentId, column, index });
  const empty = blocks.length === 0;
  return (
    <div data-drop-list data-parent={parentId ?? ''} data-column={column} className={empty ? 'rounded-lg border border-dashed border-[color-mix(in_srgb,var(--email-ink)_30%,transparent)] py-8' : undefined}>
      {blocks.map((block, index) => (
        <Fragment key={block.id}>
          <InsertPoint place={at(index)} />
          <BlockFrame block={block} place={at(index)} theme={theme} isLast={index === blocks.length - 1} />
        </Fragment>
      ))}
      <InsertPoint place={at(blocks.length)} alwaysShown={empty} />
    </div>
  );
}
