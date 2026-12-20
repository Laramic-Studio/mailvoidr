import { useHoverPill } from '@/components/avara/motion';
import { EmptyState } from '@/components/EmptyState';
import { QueryErrorState } from '@/components/QueryErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import type { InboxList } from '@/hooks/useInboxList';
import { LoadMore } from './LoadMore';
import { MessageRow } from './MessageRow';

/** The emails themselves, newest first, loading more on scroll. */
export function MessageList({ list }: { list: InboxList }) {
  const { query, messages, selected } = list;
  const { containerProps, pillRef } = useHoverPill<HTMLDivElement>();

  if (query.isError) return <QueryErrorState size="compact" error={query.error} subject="emails" onRetry={() => void query.refetch()} retrying={query.isFetching} />;
  if (query.isPending) {
    return (
      <div aria-busy className="space-y-7 px-6 py-4">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="space-y-2.5">
            <Skeleton className="h-3 w-24 rounded-full" />
            <Skeleton className="h-4 w-full rounded-full" />
          </div>
        ))}
      </div>
    );
  }
  if (messages.length === 0) {
    return list.searchText ? (
      <EmptyState art="search" size="compact" title="No emails match" description="Try a different search." />
    ) : (
      <EmptyState
        art="inbox"
        size="compact"
        title={list.readFilter === 'unread' ? "You're all caught up" : list.readFilter === 'read' ? 'No read emails yet' : 'No emails yet'}
      />
    );
  }

  return (
    <div {...containerProps} className="relative px-2 pb-2">
      <span ref={pillRef} aria-hidden className="pointer-events-none absolute left-0 top-0 rounded-[1.1rem] bg-foreground/[0.04] opacity-0" />
      <ul className="space-y-0.5">
        {messages.map((message) => (
          <li key={message.id}>
            <MessageRow message={message} open={message.id === selected?.id} onOpen={() => list.open(message.id)} />
          </li>
        ))}
      </ul>
      {query.hasNextPage && <LoadMore busy={query.isFetchingNextPage} onReach={() => void query.fetchNextPage()} />}
    </div>
  );
}
