import type { DataColumn } from '@/components/avara/DataTable';
import { StatusPill } from '@/components/avara/StatusPill';
import { formatRelativeTime } from '@/lib/relative-time';
import { summariseEvents } from '@/lib/webhook-events';
import type { WebhookEndpoint } from '@/types';

export const ENDPOINT_COLUMNS: DataColumn<WebhookEndpoint>[] = [
  {
    key: 'url',
    header: 'Endpoint',
    cell: (row) => (
      <div className="max-w-[36vw] sm:max-w-[300px]">
        <span title={row.url} className="block truncate font-code text-[13px] font-medium">{row.url.replace(/^https:\/\//, '')}</span>
        {row.description && <span className="mt-0.5 block truncate text-[12.5px] text-muted-foreground">{row.description}</span>}
      </div>
    ),
  },
  { key: 'events', header: 'Events', className: 'hidden lg:table-cell text-muted-foreground', cell: (row) => <span title={row.events.join(', ')}>{summariseEvents(row.events)}</span> },
  {
    key: 'status',
    header: 'Status',
    cell: (row) => (row.status === 'active' ? <StatusPill status="active" /> : <StatusPill status="paused" tone="warn" />),
  },
  {
    key: 'rate',
    header: 'Delivered',
    className: 'hidden md:table-cell tabular-nums',
    cell: (row) => (row.success_rate == null ? <span className="text-muted-foreground">—</span> : `${row.success_rate}%`),
  },
  {
    key: 'last',
    header: 'Last event',
    className: 'hidden sm:table-cell whitespace-nowrap tabular-nums text-muted-foreground',
    cell: (row) => (row.last_delivery_at ? formatRelativeTime(row.last_delivery_at) : 'None yet'),
  },
];
