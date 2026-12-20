import { useMemo } from 'react';
import { FOCUS, SOFT, TRAY, WELL } from '@/components/avara/styles';
import type { MarketplaceActions } from '@/hooks/useMarketplaceActions';
import { marketplaceByline, marketplacePreview } from '@/lib/templates/marketplace';
import { cn } from '@/lib/utils';
import type { TemplateMarketplaceItem } from '@/types';
import { AddTemplateButton } from './AddTemplateButton';
import { TemplateThumbnail } from './TemplateThumbnail';

/** One public template: the email itself, then its name, who made it, and the button to take it. */
export function TemplateCard({ item, actions }: { item: TemplateMarketplaceItem; actions: MarketplaceActions }) {
  const { html } = useMemo(() => marketplacePreview(item), [item]);

  return (
    <article data-testid={`marketplace-card-${item.id}`} className={cn(TRAY, 'group flex min-w-0 flex-col p-2')}>
      <button
        type="button"
        aria-label={`Preview ${item.name}`}
        data-testid={`marketplace-preview-${item.id}`}
        onClick={() => actions.setPreviewing(item)}
        className={cn('relative block h-72 w-full overflow-hidden rounded-[1.25rem] px-5 pt-5', WELL, FOCUS)}
      >
        <div className={cn('h-full transition-transform duration-500 group-hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0', SOFT)}>
          {/* Runs past the bottom edge, so lifting it never shows a gap. */}
          <div className="h-[calc(100%+0.5rem)]">
            <TemplateThumbnail html={html} />
          </div>
        </div>
      </button>
      <div className="flex flex-1 items-center justify-between gap-3 px-3 pb-2.5 pt-3.5">
        <div className="min-w-0">
          <h2 className="truncate text-[14.5px] font-medium tracking-tight" title={item.name}>{item.name}</h2>
          <p className="mt-0.5 truncate text-[12.5px] tabular-nums text-muted-foreground">{marketplaceByline(item)}</p>
        </div>
        <AddTemplateButton item={item} actions={actions} />
      </div>
    </article>
  );
}
