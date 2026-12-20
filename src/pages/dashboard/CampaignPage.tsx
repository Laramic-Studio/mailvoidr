import { useParams, useSearchParams } from 'react-router-dom';
import { PanelSkeleton } from '@/components/avara/PanelSkeleton';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { QueryErrorState } from '@/components/QueryErrorState';
import { useCanEdit } from '@/hooks/useCanEdit';
import { useCampaign } from '@/hooks/useNewsletter';
import CampaignBuilder from '@/pages/dashboard/CampaignBuilder';
import CampaignDetail from '@/pages/dashboard/CampaignDetail';

/** A draft opens in the builder. Anything later opens as a summary. */
export default function CampaignPage() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const canEdit = useCanEdit();
  const query = useCampaign(id);
  const campaign = query.data?.campaign;

  if (!campaign) {
    return (
      <DashboardLayout>
        {query.isError ? (
          <QueryErrorState error={query.error} subject="this campaign" onRetry={() => void query.refetch()} retrying={query.isFetching} framed />
        ) : (
          <PanelSkeleton label="Loading campaign" />
        )}
      </DashboardLayout>
    );
  }

  const editing = campaign.status === 'draft' || (campaign.status === 'scheduled' && params.get('edit') === '1');
  return editing && canEdit ? <CampaignBuilder key={campaign.id} campaign={campaign} /> : <CampaignDetail key={campaign.id} campaign={campaign} />;
}
