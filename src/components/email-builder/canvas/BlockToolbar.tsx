import { ArrowDown, ArrowUp, Copy, Trash2 } from 'lucide-react';
import type { Block, BlockType } from '@/lib/email-builder/types';
import { cn } from '@/lib/utils';
import { FormatTools } from './FormatTools';
import { BarRule, FLOATING_BAR, ToolButton } from '../ToolButton';
import { CaretVariableMenu } from './CaretVariableMenu';
import { useBuilder } from '../builder-context';

const TYPED = new Set<BlockType>(['text', 'heading', 'button', 'quote']);

/** Tools for the selected block. It keeps one place above the email, so it never covers what is being written. */
export function BlockToolbar({ block }: { block: Block }) {
  const { nudge, canNudge, duplicate, remove } = useBuilder();
  const typed = TYPED.has(block.type);

  return (
    <div className="pointer-events-none absolute inset-x-2 top-4 z-20 flex justify-center xl:left-[304px] xl:right-[332px]">
      <div role="toolbar" aria-label="Block tools" className={cn(FLOATING_BAR, 'pointer-events-auto max-w-full overflow-x-auto [scrollbar-width:none]')}>
        {block.type === 'text' && <FormatTools />}
        {typed && <><CaretVariableMenu /><BarRule /></>}
        <ToolButton icon={ArrowUp} label="Move up" disabled={!canNudge(block.id, -1)} onClick={() => nudge(block.id, -1)} />
        <ToolButton icon={ArrowDown} label="Move down" disabled={!canNudge(block.id, 1)} onClick={() => nudge(block.id, 1)} />
        <ToolButton icon={Copy} label="Duplicate" onClick={() => duplicate(block.id)} />
        <ToolButton icon={Trash2} label="Delete" className="hover:text-rose-600 dark:hover:text-rose-400" onClick={() => remove(block.id)} />
      </div>
    </div>
  );
}
