import { useMemo, useState } from 'react';
import { PillTabs } from '@/components/avara/PillTabs';
import { TableCard } from '@/components/avara/TableCard';
import { TablePager } from '@/components/avara/TablePager';
import { EmptyState } from '@/components/EmptyState';
import { FormSelect } from '@/components/form/FormSelect';
import type { DeliveryFilters } from '@/hooks/useDeliveryFilters';
import { useWebhookDeliveries } from '@/hooks/useWebhooks';
import type { WebhookDelivery, WebhookEndpoint } from '@/types';
import { deliveryColumns } from './deliveryColumns';
import { DeliveryDrawer } from './DeliveryDrawer';

const RESULTS = [
  { value: '', label: 'All' },
  { value: 'failed', label: 'Failed' },
  { value: 'delivered', label: 'Delivered' },
];

/** Every event sent to the endpoints, and whether it arrived. */
export function DeliveriesCard({ filters, endpoints }: { filters: DeliveryFilters; endpoints: WebhookEndpoint[] }) {
  const [opened, setOpened] = useState<WebhookDelivery | null>(null);
  const query = useWebhookDeliveries(filters.params);
  const columns = useMemo(() => deliveryColumns(setOpened), []);
  const rows = query.data?.data ?? [];
  const meta = query.data?.meta;
  const choices = [{ value: 'all', label: 'All endpoints' }, ...endpoints.map((row) => ({ value: row.id, label: row.description || row.url.replace(/^https:\/\//, '') }))];
  // The list refreshes by itself, so the drawer follows the newest copy of its row.
  const current = opened && (rows.find((row) => row.id === opened.id) ?? opened);

  return (
    <>
      <TableCard
        subject="deliveries"
        query={query}
        toolbar={
          (filters.active || rows.length > 0) && (
            <>
              <PillTabs label="Filter by result" items={RESULTS} value={filters.result} onChange={filters.setResult} testId="webhook-result" />
              {endpoints.length > 1 && (
                <FormSelect data-testid="webhook-endpoint-filter" ariaLabel="Endpoint" value={filters.endpointId} onValueChange={filters.setEndpoint} options={choices} className="min-w-0 md:w-64" />
              )}
            </>
          )
        }
        rows={rows}
        columns={columns}
        rowTestId={(row) => `webhook-delivery-${row.id}`}
        onRowClick={(row) => setOpened(row)}
        filtered={filters.active}
        onClearFilters={filters.clear}
        empty={<EmptyState art="webhook" testId="webhook-deliveries-empty" title="Nothing sent yet" description="Events sent to your endpoints show up here, with your app's reply." />}
        footer={
          meta &&
          meta.last_page > 1 && (
            <TablePager testId="webhook-deliveries" page={meta.current_page} lastPage={meta.last_page} perPage={meta.per_page} total={meta.total} busy={query.isPlaceholderData} onChange={filters.setPage} />
          )
        }
      />
      <DeliveryDrawer delivery={current} onClose={() => setOpened(null)} />
    </>
  );
}
