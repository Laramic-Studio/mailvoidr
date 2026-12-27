import { Plus } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { PageHeader } from '@/components/PageHeader';
import { NewTicketDialog } from '@/components/support/NewTicketDialog';
import { TicketsCard } from '@/components/support/TicketsCard';
import { useNewTicket } from '@/hooks/useNewTicket';

export default function Support() {
  const form = useNewTicket();

  return (
    <DashboardLayout>
      <PageHeader
        title="Support"
        description="Tell us what’s wrong and follow our replies. Only you can see your tickets, not your team."
        actions={
          <PillButton primary icon={Plus} data-testid="ticket-create" onClick={form.show}>
            New ticket
          </PillButton>
        }
      />
      <TicketsCard onCreate={form.show} />
      <NewTicketDialog form={form} />
    </DashboardLayout>
  );
}
