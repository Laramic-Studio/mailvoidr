import { ConfirmDeleteDialog } from '@/components/ConfirmDeleteDialog';
import type { AudienceActions } from '@/hooks/useAudienceActions';
import { AudienceNameDialog } from './AudienceNameDialog';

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
      <ConfirmDeleteDialog
        open={Boolean(actions.deleting)}
        onOpenChange={(open) => !open && actions.setDeleting(null)}
        resourceName={actions.deleting?.name ?? ''}
        resourceLabel="audience"
        description="Subscribers stay in workspace suppression. Type the audience name to confirm."
        onConfirm={actions.deleteAudience}
        isPending={actions.deletePending}
      />
    </>
  );
}
