import { DateFilter } from '@/components/avara/DateFilter';
import { useLogRetentionDays } from '@/hooks/useBilling';
import type { EmailLogFilters, LogPeriod } from '@/hooks/useEmailLogFilters';

const PERIODS = [
  { value: 'all', label: 'All time' },
  { value: '24h', label: '24h', ariaLabel: 'Last 24 hours' },
  { value: '7d', label: '7d', ariaLabel: 'Last 7 days' },
  { value: '30d', label: '30d', ariaLabel: 'Last 30 days' },
];

export function LogsDateFilter({ filters }: { filters: EmailLogFilters }) {
  const retention = useLogRetentionDays();

  return (
    <DateFilter
      testId="logs-date-filter"
      periods={PERIODS}
      value={filters.date}
      onPeriod={(period) => filters.setPeriod(period as LogPeriod)}
      onRange={filters.setRange}
      note={retention ? `Your plan keeps logs for ${retention} days.` : undefined}
    />
  );
}
