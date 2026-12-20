import { useEffect, useMemo, useState } from 'react';
import { spanParams, type DateSpan } from '@/lib/date-range';
import type { SendLogFilters } from '@/types';

export type LogPeriod = NonNullable<SendLogFilters['period']> | 'all';

/** Search, status, domain, dates and page for the email log list. */
export function useEmailLogFilters() {
  const [statuses, setStatuses] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [domain, setDomain] = useState('all');
  const [date, setDate] = useState<LogPeriod | DateSpan>('all');
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (search === debouncedSearch) return;
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search, debouncedSearch]);

  /** The chosen dates, in the form both the list and the export send. */
  const dates = useMemo<Pick<SendLogFilters, 'period' | 'from' | 'to'>>(
    () => (typeof date === 'object' ? spanParams(date) : date === 'all' ? {} : { period: date }),
    [date],
  );

  const query = useMemo<SendLogFilters>(
    () => ({ status: statuses.length > 0 ? statuses : undefined, search: debouncedSearch, domain, ...dates, page }),
    [statuses, debouncedSearch, domain, dates, page],
  );

  /** Goes back to page 1 together with the change, so the old page is never requested with the new filter. */
  const fromFirstPage = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setPage(1);
  };

  const clear = () => {
    setStatuses([]);
    setSearch('');
    setDomain('all');
    setDate('all');
    setPage(1);
  };

  return {
    statuses, setStatuses: fromFirstPage(setStatuses),
    search, setSearch,
    domain, setDomain: fromFirstPage(setDomain),
    date, setPeriod: fromFirstPage<LogPeriod>(setDate), setRange: fromFirstPage<DateSpan>(setDate),
    setPage, dates, query, clear,
    active: statuses.length > 0 || debouncedSearch !== '' || domain !== 'all' || date !== 'all',
  };
}

export type EmailLogFilters = ReturnType<typeof useEmailLogFilters>;
