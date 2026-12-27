import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import type { DataColumn } from '@/components/avara/DataTable';
import { PillButton } from '@/components/avara/PillButton';
import { StatusPill } from '@/components/avara/StatusPill';
import { TableCard } from '@/components/avara/TableCard';
import { TablePager } from '@/components/avara/TablePager';
import { EmptyState } from '@/components/EmptyState';
import { useTickets } from '@/hooks/useSupport';
import { formatRelativeTime } from '@/lib/relative-time';
import { SUPPORT_PATH, TICKET_STATUS, topicLabel } from '@/lib/support';
import type { SupportTicket } from '@/types/support';

const COLUMNS: DataColumn<SupportTicket>[] = [
  {
    key: 'subject',
    header: 'Subject',
    cell: (row) => (
      <Link to={`${SUPPORT_PATH}/${row.id}`} onClick={(event) => event.stopPropagation()} className="line-clamp-2 font-medium [overflow-wrap:anywhere]">
        {row.subject}
      </Link>
    ),
  },
  { key: 'topic', header: 'About', className: 'hidden md:table-cell', cell: (row) => <span className="whitespace-nowrap text-muted-foreground">{topicLabel(row.topic)}</span> },
  { key: 'status', header: 'Status', cell: (row) => <StatusPill status={row.status} {...TICKET_STATUS[row.status]} /> },
  {
    key: 'last',
    header: 'Last message',
    className: 'hidden whitespace-nowrap text-right sm:table-cell',
    cell: (row) => <span className="whitespace-nowrap text-muted-foreground">{formatRelativeTime(row.last_message_at)}</span>,
  },
];

/** Every ticket this person has opened, newest activity first. */
export function TicketsCard({ onCreate }: { onCreate: () => void }) {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const query = useTickets(page);
  const meta = query.data?.meta;

  return (
    <TableCard
      subject="support tickets"
      query={query}
      rows={query.data?.data ?? []}
      columns={COLUMNS}
      rowTestId={(row) => `ticket-row-${row.id}`}
      onRowClick={(row) => navigate(`${SUPPORT_PATH}/${row.id}`)}
      empty={
        <EmptyState
          art="inbox"
          testId="tickets-empty"
          title="No tickets yet"
          description="Stuck, or something not working? Tell us and we’ll reply here and by email."
          action={
            <PillButton primary icon={Plus} data-testid="ticket-empty-create" onClick={onCreate}>
              New ticket
            </PillButton>
          }
        />
      }
      footer={
        meta && meta.last_page > 1 && (
          <TablePager page={meta.current_page} lastPage={meta.last_page} perPage={meta.per_page} total={meta.total} busy={query.isPlaceholderData} onChange={setPage} testId="tickets" />
        )
      }
    />
  );
}
