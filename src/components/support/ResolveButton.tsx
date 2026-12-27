import { Check } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { useTicketMutations } from '@/hooks/useSupport';
import { report } from '@/lib/report';

/** For when it sorted itself out, or our answer worked. */
export function ResolveButton({ ticketId }: { ticketId: string }) {
  const { resolve } = useTicketMutations();

  return (
    <PillButton
      icon={Check}
      busy={resolve.isPending}
      disabled={resolve.isPending}
      data-testid="ticket-resolve"
      onClick={() => void report(() => resolve.mutateAsync(ticketId), 'Marked as solved.', 'Could not update this ticket.')}
    >
      Mark as solved
    </PillButton>
  );
}
