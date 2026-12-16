import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Unplug } from 'lucide-react';
import { AgentLogo } from '@/components/mcp/AgentLogo';
import { disconnectMcpConnection, fetchMcpConnections, type McpConnection } from '@/lib/api/mcp';
import { toastError, toastSuccess } from '@/lib/toast';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export const MCP_CONNECTIONS_KEY = ['mcp-connections'] as const;

export function useMcpConnections() {
  return useQuery({ queryKey: MCP_CONNECTIONS_KEY, queryFn: fetchMcpConnections, retry: false });
}

function ago(value: string | null): string {
  if (!value) return 'Not used yet';
  const mins = Math.round((Date.now() - new Date(value).getTime()) / 60000);
  if (mins < 1) return 'Used just now';
  if (mins < 60) return `Used ${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `Used ${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `Used ${days} day${days === 1 ? '' : 's'} ago`;
  return `Used ${new Date(value).toLocaleDateString()}`;
}

function Access({ connection }: { connection: McpConnection }) {
  const live = connection.environment !== 'test';
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11.5px]',
        live ? 'border-primary/40 text-primary' : 'border-border text-muted-foreground',
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', live ? 'bg-primary' : 'bg-muted-foreground')} />
      {live ? 'Can send real email' : 'Sandbox and workspace'}
    </span>
  );
}

/** AI apps connected through "Connect with MailVoidr" (MCP OAuth). */
export function ConnectedApps() {
  const queryClient = useQueryClient();
  const query = useMcpConnections();
  const [pending, setPending] = useState<McpConnection | null>(null);

  const disconnect = useMutation({
    mutationFn: disconnectMcpConnection,
    onSuccess: () => {
      setPending(null);
      toastSuccess('App disconnected');
      queryClient.invalidateQueries({ queryKey: MCP_CONNECTIONS_KEY });
      queryClient.invalidateQueries({ queryKey: ['api-keys'] });
    },
    onError: (error) => toastError(error, 'Could not disconnect the app'),
  });

  const connections = query.data ?? [];

  return (
    <section className="rounded-xl border border-border bg-card" data-testid="connected-apps">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <h2 className="text-[15px] font-medium">Connected apps</h2>
        {connections.length > 0 ? (
          <span className="font-mono text-[12px] text-muted-foreground">{connections.length}</span>
        ) : null}
      </div>

      {query.isLoading ? (
        <p className="flex items-center gap-2 px-5 py-6 text-[13px] text-muted-foreground">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading…
        </p>
      ) : connections.length === 0 ? (
        <p className="px-5 py-6 text-[13px] text-muted-foreground">
          No apps connected yet. Apps you connect with Claude.ai or ChatGPT show up here, so you can disconnect them anytime.
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {connections.map((connection) => (
            <li key={connection.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-border bg-background">
                <AgentLogo name={connection.client_name} size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-medium">{connection.client_name}</p>
                <p className="mt-0.5 text-[12px] text-muted-foreground">
                  {connection.workspace ? `${connection.workspace} · ` : ''}
                  {ago(connection.last_used_at)}
                </p>
              </div>
              <Access connection={connection} />
              <button
                type="button"
                onClick={() => setPending(connection)}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-border px-3 text-[12.5px] transition-colors hover:border-destructive/50 hover:text-destructive disabled:opacity-50"
              >
                <Unplug className="h-3.5 w-3.5" />
                Disconnect
              </button>
            </li>
          ))}
        </ul>
      )}

      <AlertDialog open={pending !== null} onOpenChange={(open) => !open && !disconnect.isPending && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Disconnect {pending?.client_name}?</AlertDialogTitle>
            <AlertDialogDescription>
              It will lose access to this workspace right away. You can connect it again later from the app.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={disconnect.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={disconnect.isPending}
              onClick={(event) => {
                event.preventDefault();
                if (pending) disconnect.mutate(pending.id);
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {disconnect.isPending ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : null}
              Disconnect
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
