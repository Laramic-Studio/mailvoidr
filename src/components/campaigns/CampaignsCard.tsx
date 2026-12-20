import { useNavigate } from 'react-router-dom';
import { PillTabs } from '@/components/avara/PillTabs';
import { SearchField } from '@/components/avara/SearchField';
import { TableCard } from '@/components/avara/TableCard';
import { EmptyState, EmptyStateButton } from '@/components/EmptyState';
import { useCampaignDelete } from '@/hooks/useCampaignDelete';
import { useCampaignList } from '@/hooks/useCampaignList';
import { useCanEdit } from '@/hooks/useCanEdit';
import { useNewsletterSettings } from '@/hooks/useNewsletter';
import { campaignColumns } from './campaignColumns';
import { DeleteCampaignDialog } from './DeleteCampaignDialog';

export function CampaignsCard({ onCreate }: { onCreate?: () => void }) {
  const navigate = useNavigate();
  const settings = useNewsletterSettings();
  const list = useCampaignList();
  const canEdit = useCanEdit();
  const removal = useCampaignDelete();

  return (
    <>
      <TableCard
        subject="campaigns"
        query={list.query}
        toolbar={
          <>
            <SearchField value={list.search} onChange={list.setSearch} placeholder="Search name or subject" testId="campaign-search" />
            <PillTabs label="Filter by stage" items={list.tabs} value={list.tab} onChange={list.setTab} testId="campaign-tab" />
          </>
        }
        rows={list.rows}
        columns={campaignColumns(settings.data, canEdit ? removal.setDeleting : undefined)}
        rowTestId={(campaign) => `campaign-${campaign.id}`}
        onRowClick={(campaign) => navigate(`/dashboard/campaigns/${campaign.id}`)}
        filtered={list.filtered}
        onClearFilters={list.clear}
        empty={
          <EmptyState
            art="send"
            title="No campaigns yet"
            description="Write one email and send it to a whole audience."
            action={onCreate && <EmptyStateButton onClick={onCreate}>New campaign</EmptyStateButton>}
          />
        }
      />
      <DeleteCampaignDialog removal={removal} />
    </>
  );
}
