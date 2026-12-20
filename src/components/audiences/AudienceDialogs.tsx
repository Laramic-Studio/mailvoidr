import type { AudienceActions } from '@/hooks/useAudienceActions';
import { AudienceNameDialog } from './AudienceNameDialog';
import { DeleteAudienceDialog } from './DeleteAudienceDialog';

export function AudienceDialogs({ actions }: { actions: AudienceActions }) {
  return (
    <>
      <AudienceNameDialog
        open={actions.creating}
        onClose={() => actions.setCreating(false)}
        title="New audience"
        submitLabel="Create audience"
        withDescription
        pending={actions.createPending}
        onSubmit={(name, description) => void actions.createAudience(name, description)}
      />
      <AudienceNameDialog
        open={Boolean(actions.renaming)}
        onClose={() => actions.setRenaming(null)}
        title="Rename audience"
        submitLabel="Save"
        initialName={actions.renaming?.name}
        pending={actions.renamePending}
        onSubmit={(name) => void actions.renameAudience(name)}
      />
      <DeleteAudienceDialog
        name={actions.deleting?.name}
        onClose={() => actions.setDeleting(null)}
        onConfirm={actions.deleteAudience}
        pending={actions.deletePending}
      />
    </>
  );
}
