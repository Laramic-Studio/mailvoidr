import { useParams } from 'react-router-dom';
import { PanelSkeleton } from '@/components/avara/PanelSkeleton';
import { StatusPill } from '@/components/avara/StatusPill';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { PageHeader } from '@/components/PageHeader';
import { QueryErrorState } from '@/components/QueryErrorState';
import { ResolveButton } from '@/components/support/ResolveButton';
import { TicketReply } from '@/components/support/TicketReply';
import { TicketThread } from '@/components/support/TicketThread';
import { useTicket } from '@/hooks/useSupport';
import { TICKET_STATUS, topicLabel } from '@/lib/support';

export default function SupportTicket() {
  const { id = '' } = useParams();
  const query = useTicket(id);
  const ticket = query.data;
  const solved = ticket?.status === 'resolved';

  return (
    <DashboardLayout>
      {ticket ? (
        <>
          <PageHeader
            title={ticket.subject}
            description={topicLabel(ticket.topic)}
            actions={
              <>
                <StatusPill status={ticket.status} {...TICKET_STATUS[ticket.status]} />
                {!solved && <ResolveButton ticketId={id} />}
              </>
            }
          />
          <div className="space-y-5">
            <TicketThread messages={ticket.messages} />
            <TicketReply key={id} ticketId={id} copied={ticket.cc} solved={solved} />
          </div>
        </>
      ) : query.isError ? (
        <QueryErrorState error={query.error} subject="this ticket" onRetry={() => void query.refetch()} retrying={query.isFetching} framed />
      ) : (
        <PanelSkeleton label="Loading ticket" />
      )}
    </DashboardLayout>
  );
}
