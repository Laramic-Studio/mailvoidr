import { Trash2 } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { useCampaignDelete } from '@/hooks/useCampaignDelete';
import { useCanEdit } from '@/hooks/useCanEdit';
import type { Campaign } from '@/types/newsletter';
import { DeleteCampaignDialog } from './DeleteCampaignDialog';

/** Delete, for a campaign's own page. Shows nothing when it can't be deleted. */
export function DeleteCampaignButton({ campaign }: { campaign: Campaign }) {
  const canEdit = useCanEdit();
  const removal = useCampaignDelete();
  if (!canEdit || !campaign.can_delete) return null;

  return (
    <>
      <PillButton icon={Trash2} data-testid="campaign-delete" onClick={() => removal.setDeleting(campaign)}>Delete</PillButton>
      <DeleteCampaignDialog removal={removal} />
    </>
  );
}
