import type { DataColumn } from '@/components/avara/DataTable';
import { StatusPill } from '@/components/avara/StatusPill';
import { formatRelativeTime } from '@/lib/relative-time';
import { deliveryResult, formatDuration } from '@/lib/webhook-delivery';
import type { WebhookDelivery } from '@/types';

export function DeliveryPill({ delivery }: { delivery: WebhookDelivery }) {
  const { label, tone } = deliveryResult(delivery);
  return <StatusPill status={delivery.outcome} label={label} tone={tone} />;
}

/** The rest of each delivery shows in the drawer. */
export function deliveryColumns(onOpen: (delivery: WebhookDelivery) => void): DataColumn<WebhookDelivery>[] {
  return [
    {
      key: 'event',
      header: 'Event',
      cell: (row) => (
        // The row is clickable too; this button is how keyboard users reach it.
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onOpen(row);
          }}
          className="block w-full max-w-[40vw] text-left sm:max-w-[320px]"
        >
          <span className="block truncate font-code text-[13px] font-medium">{row.event}</span>
          <span className="mt-0.5 block truncate text-[12.5px] text-muted-foreground">{row.endpoint?.url.replace(/^https:\/\//, '') ?? '—'}</span>
        </button>
      ),
    },
    { key: 'result', header: 'Result', className: 'max-sm:rounded-r-[1.1rem]', cell: (row) => <DeliveryPill delivery={row} /> },
    { key: 'took', header: 'Reply time', className: 'hidden md:table-cell tabular-nums text-muted-foreground', cell: (row) => (row.outcome === 'paused' ? '—' : formatDuration(row.duration_ms)) },
    { key: 'when', header: 'Sent', className: 'hidden sm:table-cell whitespace-nowrap tabular-nums text-muted-foreground', cell: (row) => formatRelativeTime(row.created_at) },
  ];
}
