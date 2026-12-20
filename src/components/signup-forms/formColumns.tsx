import type { DataColumn } from '@/components/avara/DataTable';
import { StatusPill } from '@/components/newsletter/StatusPill';
import { formatCount, formatRate } from '@/lib/newsletter/format';
import type { NewsletterForm } from '@/types/newsletter';

const AUDIENCE: DataColumn<NewsletterForm> = {
  key: 'audience',
  header: 'Adds people to',
  className: 'hidden sm:table-cell text-muted-foreground',
  cell: (form) => form.audience_name ?? '—',
};

/** Columns for a list of signup forms. An audience's own list leaves the audience out. */
export function formColumns(withAudience: boolean): DataColumn<NewsletterForm>[] {
  return [
    { key: 'name', header: 'Name', cell: (form) => <span className="block max-w-[40vw] truncate font-medium sm:max-w-[280px]">{form.name}</span> },
    ...(withAudience ? [AUDIENCE] : []),
    { key: 'signups', header: 'Signups, 30 days', className: 'tabular-nums', cell: (form) => formatCount(form.signups_30d) },
    { key: 'rate', header: 'Confirmed', className: 'hidden md:table-cell tabular-nums', cell: (form) => formatRate(form.confirmation_rate) },
    { key: 'status', header: 'Status', className: 'hidden sm:table-cell', cell: (form) => <StatusPill status={form.status} /> },
  ];
}
