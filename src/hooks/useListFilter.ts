import { useMemo, useState } from 'react';

/** Search and status filtering for a list the API returns whole. */
export function useListFilter<T>(rows: T[], textOf: (row: T) => string, statusOf: (row: T) => string) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');

  const term = search.trim().toLowerCase();
  const visible = useMemo(
    () => rows.filter((row) => (status === 'all' || statusOf(row) === status) && textOf(row).toLowerCase().includes(term)),
    [rows, status, term, textOf, statusOf],
  );

  const clear = () => {
    setSearch('');
    setStatus('all');
  };

  return { visible, search, setSearch, status, setStatus, clear, active: term !== '' || status !== 'all' };
}
