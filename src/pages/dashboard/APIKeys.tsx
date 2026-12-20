import { useState } from 'react';
import { Plus } from 'lucide-react';
import { ApiKeysPanel } from '@/components/api-keys/ApiKeysPanel';
import { PillButton } from '@/components/avara/PillButton';
import { PillTabs } from '@/components/avara/PillTabs';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { PageHeader } from '@/components/PageHeader';
import type { ApiKeyEnvironment } from '@/constants/api-keys';
import { useApiKeys } from '@/hooks/useApiKeys';

const TABS = [
  { value: 'live', label: 'Live' },
  { value: 'test', label: 'Test' },
];

/** Why the create button is off, if it is. */
function blockedReason(tab: ApiKeyEnvironment, meta: NonNullable<ReturnType<typeof useApiKeys>['data']>['meta'] | undefined) {
  if (tab === 'test' ? (meta?.can_create_test ?? true) : meta?.can_create_live) return undefined;
  if (meta?.can_manage === false) return 'Only workspace owners and admins can create keys';
  return tab === 'live' ? 'Enable live sending first' : 'Select a workspace first';
}

export default function APIKeys() {
  const [tab, setTab] = useState<ApiKeyEnvironment>('live');
  const [creating, setCreating] = useState(false);
  const { data } = useApiKeys(tab);
  const blocked = blockedReason(tab, data?.meta);

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="Developer"
        title="API keys"
        description="Shared by everyone in this workspace. Owners and admins can create, view and revoke them."
        actions={
          <>
            <PillTabs
              testId="apikey-tab"
              label="Key type"
              items={TABS}
              value={tab}
              onChange={(value) => {
                setTab(value as ApiKeyEnvironment);
                setCreating(false);
              }}
            />
            <span title={blocked}>
              <PillButton primary icon={Plus} data-testid={`apikey-create-${tab}`} disabled={Boolean(blocked)} onClick={() => setCreating(true)}>
                Create {tab} key
              </PillButton>
            </span>
          </>
        }
      />
      <ApiKeysPanel key={tab} environment={tab} creating={creating} onCreatingChange={setCreating} />
    </DashboardLayout>
  );
}
