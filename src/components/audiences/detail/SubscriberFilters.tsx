import { SearchField } from '@/components/avara/SearchField';
import { FormSelect } from '@/components/form/FormSelect';
import type { useSubscriberList } from '@/hooks/useSubscriberList';
import { formatCount } from '@/lib/newsletter/format';
import { statusLabel } from '@/lib/newsletter/status';
import { SUBSCRIBER_STATUSES } from '@/types/newsletter';

export function SubscriberFilters({ list }: { list: ReturnType<typeof useSubscriberList> }) {
  const counts = list.meta?.counts;
  const tags = list.meta?.tags ?? [];
  const statuses = SUBSCRIBER_STATUSES.map((value) => ({
    value,
    label: counts?.[value] == null ? statusLabel(value) : `${statusLabel(value)} (${formatCount(counts[value])})`,
  }));

  return (
    <>
      <SearchField value={list.search} onChange={(search) => list.filter({ search })} placeholder="Search email or name" testId="subscriber-search" />
      <div className="flex gap-3">
        <FormSelect ariaLabel="Status" className="min-w-0 flex-1 md:w-44 md:flex-none" value={list.status} onValueChange={(status) => list.filter({ status })} options={[{ value: 'all', label: 'Any status' }, ...statuses]} />
        {tags.length > 0 && (
          <FormSelect ariaLabel="Tag" className="min-w-0 flex-1 md:w-36 md:flex-none" value={list.tag} onValueChange={(tag) => list.filter({ tag })} options={[{ value: 'all', label: 'Any tag' }, ...tags.map((tag) => ({ value: tag, label: tag }))]} />
        )}
      </div>
    </>
  );
}
