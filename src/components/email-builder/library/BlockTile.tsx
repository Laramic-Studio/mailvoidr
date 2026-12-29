import { FOCUS, SOFT } from '@/components/avara/styles';
import type { LibraryItem } from '@/lib/email-builder/library';
import { cn } from '@/lib/utils';
import { useBuilder } from '../builder-context';
import { useLibraryDrag } from './useLibraryDrag';

/** A longer name does not fit in half of the panel, so it gets the whole row. */
const LONG_LABEL = 12;

/** One block to add. */
export function BlockTile({ item, onAdded }: { item: LibraryItem; onAdded: () => void }) {
  const { insertNext } = useBuilder();
  const { label, icon: Icon } = item;
  const onPointerDown = useLibraryDrag({ label, icon: Icon, create: () => [item.create()], topLevelOnly: item.topLevelOnly });

  return (
    <button
      type="button"
      data-testid={`add-${item.id}`}
      onPointerDown={onPointerDown}
      onClick={() => { insertNext([item.create()]); onAdded(); }}
      className={cn('group flex h-11 select-none items-center gap-2.5 rounded-[1rem] pl-1.5 pr-2 text-left text-[13px] transition-colors duration-300 hover:bg-foreground/[0.05] active:cursor-grabbing', SOFT, FOCUS, label.length > LONG_LABEL && 'col-span-2')}
    >
      <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-[0.7rem] bg-foreground/[0.05] text-muted-foreground transition-[transform,color] duration-300 group-hover:-rotate-3 group-hover:scale-105 group-hover:text-foreground motion-reduce:transform-none', SOFT)}>
        <Icon className="h-4 w-4" strokeWidth={1.75} />
      </span>
      <span className="truncate">{label}</span>
    </button>
  );
}
