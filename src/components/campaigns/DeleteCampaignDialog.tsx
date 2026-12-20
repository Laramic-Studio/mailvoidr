import { ConfirmDialog } from '@/components/ConfirmDialog';
import type { CampaignDelete } from '@/hooks/useCampaignDelete';
import { useLastValue } from '@/hooks/useLastValue';

/** Open while a campaign is chosen. Only campaigns that were never sent get this far. */
export function DeleteCampaignDialog({ removal }: { removal: CampaignDelete }) {
  // Keeps the name in the dialog while it closes.
  const campaign = useLastValue(removal.deleting);

  return (
    <ConfirmDialog
      open={Boolean(removal.deleting)}
      onClose={() => removal.setDeleting(null)}
      title={`Delete ${campaign?.name ?? ''}?`}
      description="It was never sent to anyone. This can't be undone."
      confirmLabel="Delete campaign"
      pending={removal.pending}
      onConfirm={() => void removal.confirm()}
      confirmTestId="campaign-delete-confirm"
    />
  );
}
