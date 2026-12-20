import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { EmptyState } from '@/components/EmptyState';
import { PageHeader } from '@/components/PageHeader';
import { QueryErrorState } from '@/components/QueryErrorState';
import { useAuth } from '@/hooks/useAuth';
import { fetchAuditLog } from '@/lib/api/team';
import { queryKeys } from '@/lib/query-keys';
import { useWorkspaceStore } from '@/stores/workspace-store';

const CATEGORIES: [string, string][] = [
  ['', 'All'],
  ['member', 'Team'],
  ['api_key', 'API keys'],
  ['domain', 'Domains'],
  ['webhook', 'Webhooks'],
  ['ip', 'IP whitelist'],
  ['smtp', 'SMTP'],
  ['billing', 'Billing'],
];

function formatWhen(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export default function AuditLog() {
  const { user } = useAuth();
  const workspaceId = useWorkspaceStore((s) => s.workspaceId);
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: queryKeys.team.auditLog(workspaceId ?? '', category, page),
    queryFn: () => fetchAuditLog(workspaceId!, { category, page }),
    enabled: Boolean(user?.onboarding_completed && workspaceId),
    placeholderData: keepPreviousData,
  });

  const entries = query.data?.data ?? [];
  const meta = query.data?.meta;

  function chooseCategory(next: string) {
    setCategory(next);
    setPage(1);
  }

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="Account"
        title="Audit log"
        description="Who changed what in this workspace: API keys, domains, webhooks, sending IPs, SMTP, team, and billing."
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {CATEGORIES.map(([id, label]) => (
          <button
            key={id || 'all'}
            type="button"
            onClick={() => chooseCategory(id)}
            data-testid={`audit-filter-${id || 'all'}`}
            className={`rounded-full border px-3 py-1.5 text-[12.5px] transition-colors ${
              category === id
                ? 'border-primary bg-primary/5 text-foreground'
                : 'border-border bg-card text-muted-foreground hover:bg-accent'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {query.isError ? (
        <QueryErrorState
          error={query.error}
          subject="the audit log"
          onRetry={() => query.refetch()}
          retrying={query.isFetching}
          framed
          testId="audit-log-error"
        />
      ) : (
        <div className="divide-y divide-border border border-border bg-card">
          {query.isLoading ? (
            <div className="flex items-center justify-center gap-2 p-8 text-[13px] text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading audit log…
            </div>
          ) : entries.length === 0 ? (
            <EmptyState
              art="activity"
              size="compact"
              testId="audit-log-empty"
              title="Nothing recorded yet"
              description="Changes to keys, domains, webhooks, IPs, SMTP, team, and billing appear here."
            />
          ) : (
            entries.map((entry) => {
              const ip = typeof entry.metadata?.ip === 'string' ? entry.metadata.ip : null;

              return (
                <div key={entry.id} className="flex flex-wrap items-start gap-x-4 gap-y-1 p-4" data-testid="audit-log-entry">
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px]">{entry.summary}</div>
                    <div className="mt-0.5 text-[12px] text-muted-foreground">
                      {entry.actor ? `${entry.actor.name} · ${entry.actor.email}` : 'MailVoidr (automatic)'}
                      {ip && ` · ${ip}`}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-[11.5px] text-muted-foreground">{formatWhen(entry.occurred_at)}</div>
                    <div className="font-mono text-[11px] text-muted-foreground/80">{entry.event}</div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {meta && meta.last_page > 1 && (
        <div className="mt-4 flex items-center justify-between text-[12.5px] text-muted-foreground">
          <span>
            Page {meta.current_page} of {meta.last_page} · {meta.total.toLocaleString()} entries
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1 || query.isFetching}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-full border border-border bg-card px-3 py-1.5 hover:bg-accent disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= meta.last_page || query.isFetching}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-full border border-border bg-card px-3 py-1.5 hover:bg-accent disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
