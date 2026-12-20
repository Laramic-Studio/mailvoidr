import { PillButton } from '@/components/avara/PillButton';
import { PillLink } from '@/components/avara/PillLink';
import { TRAY } from '@/components/avara/styles';
import { TablePager } from '@/components/avara/TablePager';
import { EmptyState } from '@/components/EmptyState';
import { QueryErrorState } from '@/components/QueryErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import type { MarketplaceActions } from '@/hooks/useMarketplaceActions';
import type { MarketplaceList } from '@/hooks/useMarketplaceList';
import { cn } from '@/lib/utils';
import { TemplateCard } from './TemplateCard';

const GRID = 'grid gap-4 sm:grid-cols-2 xl:grid-cols-3';

/** The cards and pager, or what to show when there are none. */
export function TemplateGrid({ list, actions }: { list: MarketplaceList; actions: MarketplaceActions }) {
  const { query, items, meta } = list;

  if (query.isError) {
    return (
      <div className={TRAY}>
        <QueryErrorState error={query.error} subject="the marketplace" onRetry={() => void query.refetch()} retrying={query.isFetching} />
      </div>
    );
  }
  if (query.isPending) {
    return (
      <div className={GRID} aria-busy="true" aria-label="Loading templates">
        {Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className="h-[22.5rem] rounded-[1.75rem]" />)}
      </div>
    );
  }
  if (items.length === 0) {
    return (
      <div className={TRAY}>
        {list.filtered ? (
          <EmptyState art="search" title="No templates match" description="Try a different search or type." action={<PillButton onClick={list.clear}>Clear filters</PillButton>} />
        ) : (
          <EmptyState
            art="pages"
            testId="marketplace-empty"
            title="No public templates yet"
            description="Templates you set to public show up here for everyone."
            action={<PillLink to="/dashboard/templates">My templates</PillLink>}
          />
        )}
      </div>
    );
  }
  return (
    <>
      <div className={cn(GRID, 'transition-opacity duration-300', query.isPlaceholderData && 'opacity-60')}>
        {items.map((item) => <TemplateCard key={item.id} item={item} actions={actions} />)}
      </div>
      {meta && meta.last_page > 1 && (
        <TablePager testId="marketplace" page={meta.current_page} lastPage={meta.last_page} perPage={meta.per_page} total={meta.total} busy={query.isFetching} onChange={list.setPage} />
      )}
    </>
  );
}
