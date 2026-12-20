import type { DataColumn } from '@/components/avara/DataTable';
import { StatusPill } from '@/components/avara/StatusPill';
import type { EmailSendLog } from '@/types';
import { formatTimestamp } from './formatTimestamp';

/** The email log columns. The rest of each email shows in the drawer, so small screens keep only the essentials. */
export function logColumns(onOpen: (id: string) => void): DataColumn<EmailSendLog>[] {
  return [
    {
      key: 'recipient',
      header: 'Recipient',
      cell: (log) => (
        // The row is clickable too; this button is how keyboard users reach it.
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onOpen(log.id);
          }}
          className="block w-full min-w-0 max-w-[38vw] text-left outline-none sm:max-w-[300px]"
        >
          <span className="block truncate font-medium">{log.recipient ?? '—'}</span>
          <span className="mt-0.5 block truncate text-[12.5px] text-muted-foreground">{log.subject || 'No subject'}</span>
        </button>
      ),
    },
    { key: 'status', header: 'Status', className: 'max-sm:rounded-r-[1.1rem]', cell: (log) => <StatusPill status={log.status} /> },
    { key: 'domain', header: 'Domain', className: 'hidden lg:table-cell text-muted-foreground', cell: (log) => log.domain },
    {
      key: 'response',
      header: 'Response',
      className: 'hidden xl:table-cell',
      cell: (log) => (
        <span className="block max-w-[220px] truncate font-code text-[12px] text-muted-foreground" title={log.response ?? undefined}>
          {log.response ?? '—'}
        </span>
      ),
    },
    {
      key: 'message_id',
      header: 'Message ID',
      className: 'hidden xl:table-cell',
      cell: (log) => (
        <span className="block max-w-[140px] truncate font-code text-[12px] text-muted-foreground">{log.message_id ?? log.id.slice(0, 8)}</span>
      ),
    },
    {
      key: 'time',
      header: 'Time',
      className: 'hidden sm:table-cell whitespace-nowrap tabular-nums text-muted-foreground',
      cell: (log) => formatTimestamp(log.sent_at ?? log.queued_at ?? log.created_at),
    },
  ];
}
