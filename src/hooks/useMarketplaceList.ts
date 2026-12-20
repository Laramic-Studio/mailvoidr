import { useEffect, useState } from 'react';
import { useTemplateMarketplace } from '@/hooks/useTemplateMarketplace';

/** Public templates, searched, filtered and paged by the server. Any new filter starts at page one. */
export function useMarketplaceList() {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ search: '', category: 'all', page: 1 });

  useEffect(() => {
    if (search === filters.search) return;
    const timer = window.setTimeout(() => setFilters((current) => ({ ...current, search, page: 1 })), 300);
    return () => window.clearTimeout(timer);
  }, [search, filters.search]);

  const query = useTemplateMarketplace(
    filters.search.trim() || undefined,
    filters.category === 'all' ? undefined : filters.category,
    filters.page,
  );

  return {
    query,
    items: query.data?.data ?? [],
    meta: query.data?.meta,
    search,
    setSearch,
    category: filters.category,
    setCategory: (category: string) => setFilters((current) => ({ ...current, category, page: 1 })),
    setPage: (page: number) => setFilters((current) => ({ ...current, page })),
    filtered: filters.search.trim() !== '' || filters.category !== 'all',
    clear: () => {
      setSearch('');
      setFilters({ search: '', category: 'all', page: 1 });
    },
  };
}

export type MarketplaceList = ReturnType<typeof useMarketplaceList>;
