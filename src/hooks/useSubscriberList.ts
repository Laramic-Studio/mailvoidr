import { useState } from 'react';
import { useSubscribers } from '@/hooks/useNewsletter';

/** One audience's subscribers, filtered and paged by the server. Any new filter starts at page one. */
export function useSubscriberList(audienceId: string) {
  const [filters, setFilters] = useState({ search: '', status: 'all', tag: 'all', page: 1 });
  const { search, status, tag, page } = filters;
  const query = useSubscribers(audienceId, {
    search: search.trim() || undefined,
    status: status === 'all' ? undefined : status,
    tag: tag === 'all' ? undefined : tag,
    page,
  });

  return {
    query,
    meta: query.data?.meta,
    rows: query.data?.data ?? [],
    ...filters,
    filter: (patch: Partial<Omit<typeof filters, 'page'>>) => setFilters((current) => ({ ...current, ...patch, page: 1 })),
    setPage: (next: number) => setFilters((current) => ({ ...current, page: next })),
    filtered: search.trim() !== '' || status !== 'all' || tag !== 'all',
    clear: () => setFilters({ search: '', status: 'all', tag: 'all', page: 1 }),
  };
}
