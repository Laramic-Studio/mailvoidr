import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Unplug } from 'lucide-react';
import { disconnectMcpConnection, fetchMcpConnections, type McpEnvironment } from '@/lib/api/mcp';
import { toastError, toastSuccess } from '@/lib/toast';

const QUERY_KEY = ['mcp-connections'] as const;

const ENVIRONMENT_LABEL: Record<McpEnvironment, string> = {
  test: 'Connected',
  live: 'Real sending on',
  both: 'Real sending on',
};

function formatDate(value: string | null): string {
  return value ? new Date(value).toLocaleString() : 'Never';
}

/** AI apps connected through "Connect with MailVoidr" (MCP OAuth). Hidden when there are none. */
export function ConnectedApps() {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: QUERY_KEY, queryFn: fetchMcpConnections, retry: false });

  const disconnect = useMutation({
    mutationFn: disconnectMcpConnection,
    onSuccess: () => {
      toastSuccess('App disconnected');
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['api-keys'] });
    },
    onError: (error) => toastError(error, 'Could not disconnect the app'),
  });

  const connections = query.data ?? [];
  if (connections.length === 0) return null;

  return (
    <section className="mt-6 border border-border bg-card" data-testid="connected-apps">
      <h2 className="border-b border-border px-5 py-3 text-[15px] font-medium">Connected apps</h2>
      <ul className="divide-y divide-border">
        {connections.map((connection) => (
          <li key={connection.id} className="flex items-center justify-between gap-4 px-5 py-3">
            <div className="min-w-0">
              <p className="truncate text-[14px]">{connection.client_name}</p>
              <p className="text-[12px] text-muted-foreground">
                {ENVIRONMENT_LABEL[connection.environment]}
                {connection.workspace ? ` · ${connection.workspace}` : ''} · Last used{' '}
                {formatDate(connection.last_used_at)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => disconnect.mutate(connection.id)}
              disabled={disconnect.isPending}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-[12px] hover:bg-muted disabled:opacity-50"
            >
              {disconnect.isPending && disconnect.variables === connection.id ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Unplug className="h-3 w-3" />
              )}
              Disconnect
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
