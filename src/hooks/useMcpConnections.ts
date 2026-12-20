import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { disconnectMcpConnection, fetchMcpConnections } from '@/lib/api/mcp';
import { toastError, toastSuccess } from '@/lib/toast';

const CONNECTIONS_KEY = ['mcp-connections'] as const;

/** The AI apps signed in to this account. */
export function useMcpConnections() {
  return useQuery({ queryKey: CONNECTIONS_KEY, queryFn: fetchMcpConnections, retry: false });
}

export function useDisconnectMcp(onDone: () => void) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: disconnectMcpConnection,
    onSuccess: () => {
      onDone();
      toastSuccess('App disconnected.');
      void queryClient.invalidateQueries({ queryKey: CONNECTIONS_KEY });
      void queryClient.invalidateQueries({ queryKey: ['api-keys'] });
    },
    onError: (error) => toastError(error, 'Could not disconnect the app.'),
  });
}
