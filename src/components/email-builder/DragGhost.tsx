import type { BlockDrag } from '@/hooks/email-builder/useBlockDrag';
import { cn } from '@/lib/utils';
import { FLOATING_BAR } from './ToolButton';

/** The label that follows the pointer while a block is dragged. */
export function DragGhost({ dragging }: { dragging: BlockDrag['dragging'] }) {
  if (!dragging) return null;
  const { item: { label, icon: Icon }, x, y } = dragging;
  return (
    <div aria-hidden className={cn(FLOATING_BAR, 'pointer-events-none fixed left-0 top-0 z-50 gap-2 px-4 py-2 text-[13px] font-medium')} style={{ transform: `translate(${x + 12}px, ${y + 12}px)` }}>
      <Icon className="h-4 w-4" />
      {label}
    </div>
  );
}
