import { useState } from 'react';
import { Unplug } from 'lucide-react';
import { Panel } from '@/components/avara/Panel';
import { PillButton } from '@/components/avara/PillButton';
import { WELL } from '@/components/avara/styles';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EmptyState } from '@/components/EmptyState';
import { AgentLogo } from '@/components/mcp/AgentLogo';
import { QueryErrorState } from '@/components/QueryErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { useLastValue } from '@/hooks/useLastValue';
import { useDisconnectMcp, useMcpConnections } from '@/hooks/useMcpConnections';
import type { McpConnection } from '@/lib/api/mcp';
import { formatRelativeTime } from '@/lib/relative-time';
import { cn } from '@/lib/utils';

function AppRow({ app, onDisconnect }: { app: McpConnection; onDisconnect: () => void }) {
  const details = [
    app.workspace,
    app.environment === 'test' ? 'Can’t send real email' : 'Can send real email',
    app.last_used_at ? `Last used ${formatRelativeTime(app.last_used_at).toLowerCase()}` : 'Not used yet',
  ];

  return (
    <li className="flex items-center gap-3.5 py-3">
      <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-full', WELL)}>
        <AgentLogo name={app.client_name} size={20} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14px] font-medium">{app.client_name}</p>
        <p className="text-[12.5px] text-muted-foreground">{details.filter(Boolean).join(' · ')}</p>
      </div>
      <PillButton icon={Unplug} onClick={onDisconnect} aria-label={`Disconnect ${app.client_name}`} className="px-3 sm:px-4">
        <span className="hidden sm:inline">Disconnect</span>
      </PillButton>
    </li>
  );
}

/** AI apps that signed in to MailVoidr. Apps that use an API key are not listed. */
export function ConnectedApps() {
  const { data, isLoading, isError, error, refetch, isFetching } = useMcpConnections();
  const [pending, setPending] = useState<McpConnection | null>(null);
  const shown = useLastValue(pending);
  const disconnect = useDisconnectMcp(() => setPending(null));

  return (
    <Panel title="Connected apps">
      <div data-testid="connected-apps">
        {isLoading ? (
          <div role="status" aria-label="Loading connected apps" className="px-6 pb-6">
            <Skeleton className="h-10 w-full rounded-full" />
          </div>
        ) : isError ? (
          <QueryErrorState size="compact" error={error} subject="connected apps" onRetry={() => void refetch()} retrying={isFetching} />
        ) : data?.length ? (
          <ul className="divide-y divide-foreground/[0.06] px-6 pb-3">
            {data.map((app) => (
              <AppRow key={app.id} app={app} onDisconnect={() => setPending(app)} />
            ))}
          </ul>
        ) : (
          <EmptyState art="door" size="compact" title="No apps connected yet" description="Apps that sign in to MailVoidr show here. Apps that use an API key do not." />
        )}
      </div>
      <ConfirmDialog
        open={pending !== null}
        onClose={() => !disconnect.isPending && setPending(null)}
        title={`Disconnect ${shown?.client_name ?? ''}?`}
        description="It loses access to this workspace right away. You can connect it again later."
        confirmLabel="Disconnect"
        pending={disconnect.isPending}
        onConfirm={() => pending && disconnect.mutate(pending.id)}
      />
    </Panel>
  );
}
