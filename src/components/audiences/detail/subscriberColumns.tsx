import type { DataColumn } from '@/components/avara/DataTable';
import { Tag } from '@/components/avara/Tag';
import { StatusPill } from '@/components/newsletter/StatusPill';
import { formatShortDate } from '@/lib/newsletter/format';
import { statusLabel } from '@/lib/newsletter/status';
import type { Subscriber } from '@/types/newsletter';

const SHOWN = 2;

function Tags({ tags }: { tags: string[] }) {
  if (tags.length === 0) return <>—</>;
  return (
    <span title={tags.join(', ')} className="flex gap-1">
      {tags.slice(0, SHOWN).map((tag) => <Tag key={tag} className="max-w-28 truncate">{tag}</Tag>)}
      {tags.length > SHOWN && <Tag>+{tags.length - SHOWN}</Tag>}
    </span>
  );
}

export const SUBSCRIBER_COLUMNS: DataColumn<Subscriber>[] = [
  {
    key: 'email',
    header: 'Subscriber',
    cell: (person) => (
      <span className="block max-w-[46vw] sm:max-w-[280px]">
        <span className="block truncate font-medium">{person.email}</span>
        {person.name && <span className="mt-0.5 block truncate text-[12.5px] text-muted-foreground">{person.name}</span>}
      </span>
    ),
  },
  { key: 'status', header: 'Status', cell: (person) => <StatusPill status={person.status} /> },
  { key: 'tags', header: 'Tags', className: 'hidden lg:table-cell', cell: (person) => <Tags tags={person.tags} /> },
  { key: 'source', header: 'Came from', className: 'hidden md:table-cell text-muted-foreground', cell: (person) => (person.source ? statusLabel(person.source) : '—') },
  { key: 'added', header: 'Added', className: 'hidden sm:table-cell whitespace-nowrap tabular-nums text-muted-foreground', cell: (person) => formatShortDate(person.created_at) },
];
