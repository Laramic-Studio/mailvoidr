import { useMemo } from 'react';
import { DataTable } from '@/components/avara/DataTable';
import { TablePager } from '@/components/avara/TablePager';
import { TRAY } from '@/components/avara/styles';
import { QueryErrorState } from '@/components/QueryErrorState';
import type { EmailLogFilters } from '@/hooks/useEmailLogFilters';
import type { useSends } from '@/hooks/useSends';
import { logColumns } from './logColumns';
import { LogsEmpty } from './LogsEmpty';
import { LogsToolbar } from './LogsToolbar';

/** The log list: filters, table and pages in one card. */
export function LogsCard({
  filters,
  sends,
  onOpen,
}: {
  filters: EmailLogFilters;
  sends: ReturnType<typeof useSends>;
  onOpen: (id: string) => void;
}) {
  const { data, isPending, isError, error, isFetching, isPlaceholderData, refetch } = sends;
  const columns = useMemo(() => logColumns(onOpen), [onOpen]);
  const logs = data?.data ?? [];

  return (
    <section aria-label="Email logs" className={TRAY}>
      <LogsToolbar filters={filters} />
      {isError ? (
        <QueryErrorState error={error} subject="email logs" onRetry={() => void refetch()} retrying={isFetching} />
      ) : !isPending && logs.length === 0 ? (
        <LogsEmpty filtered={filters.active} onClear={filters.clear} />
      ) : (
        <DataTable
          columns={columns}
          rows={logs}
          loading={isPending}
          stale={isPlaceholderData}
          onRowClick={(log) => onOpen(log.id)}
          rowTestId={(log) => `log-row-${log.id}`}
        />
      )}
      {data && logs.length > 0 ? (
        <TablePager
          testId="logs-page"
          page={data.meta.current_page}
          lastPage={data.meta.last_page}
          perPage={data.meta.per_page}
          total={data.meta.total}
          busy={isPlaceholderData}
          onChange={filters.setPage}
        />
      ) : (
        <div className="h-4" />
      )}
    </section>
  );
}
