import { Plus } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { TableCard } from '@/components/avara/TableCard';
import { EmptyState } from '@/components/EmptyState';
import type { useWebhookAccess } from '@/hooks/useWebhookAccess';
import type { WebhookActions } from '@/hooks/useWebhookActions';
import type { useWebhooks } from '@/hooks/useWebhooks';
import type { WebhookEndpoint } from '@/types';
import { ENDPOINT_COLUMNS } from './endpointColumns';
import { EndpointMenu } from './EndpointMenu';

/** The addresses that get events. */
export function EndpointsCard({
  query,
  actions,
  access: { canManage, canDelete },
}: {
  query: ReturnType<typeof useWebhooks>;
  actions: WebhookActions;
  access: ReturnType<typeof useWebhookAccess>;
}) {
  const menu = {
    key: 'actions',
    header: <span className="sr-only">Actions</span>,
    className: 'w-12 text-right',
    cell: (row: WebhookEndpoint) => <EndpointMenu endpoint={row} actions={actions} canDelete={canDelete} />,
  };

  return (
    <TableCard
      subject="webhook endpoints"
      query={query}
      rows={query.data?.data ?? []}
      columns={canManage ? [...ENDPOINT_COLUMNS, menu] : ENDPOINT_COLUMNS}
      rowTestId={(row) => `webhook-row-${row.id}`}
      onRowClick={canManage ? (row) => actions.setEditing(row) : undefined}
      empty={
        <EmptyState
          art="webhook"
          testId="webhooks-empty"
          title="No endpoints yet"
          description={canManage ? 'Add a URL in your app, and we tell it when an email is delivered, opened or bounces.' : 'Ask a workspace owner, admin or developer to add one.'}
          action={
            canManage && (
              <PillButton primary icon={Plus} data-testid="webhook-empty-create" onClick={() => actions.setEditing('new')}>
                Add endpoint
              </PillButton>
            )
          }
        />
      }
    />
  );
}
