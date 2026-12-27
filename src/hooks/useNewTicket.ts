import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTicketMutations } from '@/hooks/useSupport';
import { newTicketPath, SUPPORT_PATH } from '@/lib/support';
import { toastError, toastSuccess } from '@/lib/toast';
import type { NewTicket } from '@/types/support';

/** The new ticket form. It lives in the address, so any page can link straight to it. */
export function useNewTicket() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { create } = useTicketMutations();

  async function send(ticket: NewTicket) {
    try {
      const result = await create.mutateAsync(ticket);
      toastSuccess(result.message);
      navigate(`${SUPPORT_PATH}/${result.ticket.id}`, { replace: true });
    } catch (error) {
      toastError(error, 'Could not send your ticket.');
    }
  }

  return {
    open: params.has('new'),
    subject: params.get('subject') ?? '',
    show: () => navigate(newTicketPath()),
    close: () => navigate(SUPPORT_PATH, { replace: true }),
    send,
    sending: create.isPending,
  };
}

export type NewTicketForm = ReturnType<typeof useNewTicket>;
