import { useMemo } from 'react';
import { Globe } from 'lucide-react';
import { MultiSelect } from '@/components/avara/MultiSelect';
import { SearchField } from '@/components/avara/SearchField';
import { FormSelect } from '@/components/form/FormSelect';
import { useDomains } from '@/hooks/useDomains';
import type { EmailLogFilters } from '@/hooks/useEmailLogFilters';

const dot = (color: string) => <span aria-hidden className={`h-2 w-2 rounded-full ${color}`} />;

const GLOBE = <Globe className="h-3.5 w-3.5" />;

const STATUSES = [
  { value: 'queued', label: 'Queued', leading: dot('bg-amber-500') },
  { value: 'sent', label: 'Sent', leading: dot('bg-primary/50') },
  { value: 'delivered', label: 'Delivered', leading: dot('bg-primary') },
  { value: 'bounced', label: 'Bounced', leading: dot('bg-rose-400') },
  { value: 'failed', label: 'Failed', leading: dot('bg-rose-600') },
];

export function LogsToolbar({ filters }: { filters: EmailLogFilters }) {
  const { data } = useDomains();
  const domainOptions = useMemo(
    () => [
      { value: 'all', label: 'All domains', leading: GLOBE },
      ...(data?.data ?? []).filter((d) => d.status === 'verified').map((d) => ({ value: d.domain, label: d.domain, leading: GLOBE })),
    ],
    [data],
  );

  return (
    <div className="grid grid-cols-2 gap-3 px-4 pb-4 pt-4 sm:px-6 sm:pt-6 lg:grid-cols-[1fr_15rem_13rem]">
      <SearchField
        testId="logs-search"
        value={filters.search}
        onChange={filters.setSearch}
        placeholder="Search by recipient, subject, message ID…"
        className="col-span-2 lg:col-span-1"
      />
      <FormSelect
        data-testid="logs-domain-filter"
        value={filters.domain}
        onValueChange={filters.setDomain}
        options={domainOptions}
        ariaLabel="Domain"
      />
      <MultiSelect
        testId="logs-status"
        label="Status"
        allLabel="All statuses"
        options={STATUSES}
        value={filters.statuses}
        onChange={filters.setStatuses}
      />
    </div>
  );
}
