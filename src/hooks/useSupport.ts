import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createTicket, fetchTicket, fetchTickets, replyToTicket, resolveTicket, type TicketResult } from '@/lib/api/support';
import { queryKeys } from '@/lib/query-keys';
import type { NewMessage } from '@/types/support';

export function useTickets(page: number) {
  return useQuery({
    queryKey: queryKeys.support.list(page),
    queryFn: () => fetchTickets(page),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
  });
}

/** One ticket. It checks for our reply while the page is open. */
export function useTicket(id: string) {
  return useQuery({
    queryKey: queryKeys.support.ticket(id),
    queryFn: () => fetchTicket(id),
    refetchInterval: (query) => (query.state.status === 'error' && !query.state.data ? false : 15_000),
  });
}

export function useTicketMutations() {
  const queryClient = useQueryClient();

  const onSuccess = ({ ticket }: TicketResult) => {
    queryClient.setQueryData(queryKeys.support.ticket(ticket.id), ticket);
    void queryClient.invalidateQueries({ queryKey: queryKeys.support.lists });
  };

  const create = useMutation({ mutationFn: createTicket, onSuccess });
  const reply = useMutation({ mutationFn: ({ id, ...message }: NewMessage & { id: string }) => replyToTicket(id, message), onSuccess });
  const resolve = useMutation({ mutationFn: resolveTicket, onSuccess });

  return { create, reply, resolve };
}
