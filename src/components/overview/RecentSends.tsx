import { useMemo } from 'react';
import { DataTable, type DataColumn } from '@/components/avara/DataTable';
import { Panel } from '@/components/avara/Panel';
import { PillLink } from '@/components/avara/PillLink';
import { StatusPill } from '@/components/avara/StatusPill';
import { EmptyState } from '@/components/EmptyState';
import { formatRelativeTime } from '@/lib/relative-time';
import type { DashboardRecentSend } from '@/types';

function columnsFor(onOpen: (id: string) => void): DataColumn<DashboardRecentSend>[] {
  return [
    {
      key: 'recipient',
      header: 'Recipient',
      cell: (send) => (
        // The row is clickable too; this button is how keyboard users reach it.
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onOpen(send.id);
          }}
          className="block w-full min-w-0 max-w-[42vw] text-left outline-none sm:max-w-[300px]"
        >
          <span className="block truncate font-medium">{send.recipient ?? '—'}</span>
          <span className="mt-0.5 block truncate text-[12.5px] text-muted-foreground">{send.subject || 'No subject'}</span>
        </button>
      ),
    },
    { key: 'status', header: 'Status', className: 'max-sm:rounded-r-[1.1rem]', cell: (send) => <StatusPill status={send.status} /> },
    {
      key: 'time',
      header: 'Time',
      className: 'hidden sm:table-cell whitespace-nowrap tabular-nums text-muted-foreground',
      cell: (send) => formatRelativeTime(send.created_at),
    },
  ];
}

export function RecentSends({ sends, onOpen, className }: { sends: DashboardRecentSend[]; onOpen: (id: string) => void; className?: string }) {
  const columns = useMemo(() => columnsFor(onOpen), [onOpen]);

  return (
    <Panel title="Latest emails" className={className} action={<PillLink small to="/dashboard/logs">View all</PillLink>}>
      {sends.length === 0 ? (
        <EmptyState art="send" size="compact" className="my-auto" title="No emails in this period" />
      ) : (
        <div className="pb-4">
          <DataTable columns={columns} rows={sends} onRowClick={(send) => onOpen(send.id)} rowTestId={(send) => `overview-send-${send.id}`} />
        </div>
      )}
    </Panel>
  );
}
