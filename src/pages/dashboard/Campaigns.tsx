import { useState } from 'react';
import { Plus } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { CampaignsCard } from '@/components/campaigns/CampaignsCard';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { NewCampaignDialog } from '@/components/newsletter/NewCampaignDialog';
import { PageHeader } from '@/components/PageHeader';
import { useCanEdit } from '@/hooks/useCanEdit';

export default function Campaigns() {
  const canEdit = useCanEdit();
  const [creating, setCreating] = useState(false);

  return (
    <DashboardLayout>
      <PageHeader
        title="Campaigns"
        description="Emails you send to a whole audience at once."
        actions={canEdit && <PillButton primary icon={Plus} data-testid="campaign-new" onClick={() => setCreating(true)}>New campaign</PillButton>}
      />
      <CampaignsCard onCreate={canEdit ? () => setCreating(true) : undefined} />
      <NewCampaignDialog open={creating} onOpenChange={setCreating} />
    </DashboardLayout>
  );
}
