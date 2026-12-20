import { useState } from 'react';
import { Plus } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { PillTabs } from '@/components/avara/PillTabs';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { PageHeader } from '@/components/PageHeader';
import { DeliveriesCard } from '@/components/webhooks/DeliveriesCard';
import { EndpointsCard } from '@/components/webhooks/EndpointsCard';
import { WebhookDialogs } from '@/components/webhooks/WebhookDialogs';
import { useDeliveryFilters } from '@/hooks/useDeliveryFilters';
import { useWebhookAccess } from '@/hooks/useWebhookAccess';
import { useWebhookActions } from '@/hooks/useWebhookActions';
import { useWebhooks } from '@/hooks/useWebhooks';

const TABS = [
  { value: 'endpoints', label: 'Endpoints' },
  { value: 'deliveries', label: 'Deliveries' },
];

export default function Webhooks() {
  const [tab, setTab] = useState('endpoints');
  const query = useWebhooks();
  const access = useWebhookAccess();
  const filters = useDeliveryFilters();
  const actions = useWebhookActions((endpoint) => {
    filters.show(endpoint.id, '');
    setTab('deliveries');
  });
  const endpoints = query.data?.data ?? [];

  return (
    <DashboardLayout>
      <PageHeader
        title="Webhooks"
        description="Tell your app when something happens to an email, a subscriber or a campaign."
        actions={
          endpoints.length > 0 && (
            <>
              <PillTabs testId="webhook-tab" label="Endpoints or deliveries" items={TABS} value={tab} onChange={setTab} />
              {access.canManage && (
                <PillButton primary icon={Plus} data-testid="webhook-create" onClick={() => actions.setEditing('new')}>
                  Add endpoint
                </PillButton>
              )}
            </>
          )
        }
      />
      {tab === 'deliveries' && endpoints.length > 0 ? (
        <DeliveriesCard filters={filters} endpoints={endpoints} />
      ) : (
        <EndpointsCard query={query} actions={actions} access={access} />
      )}
      <WebhookDialogs actions={actions} events={query.data?.meta.available_events ?? []} />
    </DashboardLayout>
  );
}
