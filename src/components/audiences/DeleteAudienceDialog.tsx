import { ConfirmDeleteDialog } from '@/components/ConfirmDeleteDialog';

/** Open while there is a name. Deleting an audience takes its forms and campaigns with it, so it says so. */
export function DeleteAudienceDialog({ name, onClose, onConfirm, pending }: {
  name?: string;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  pending: boolean;
}) {
  return (
    <ConfirmDeleteDialog
      open={Boolean(name)}
      onOpenChange={(open) => !open && onClose()}
      resourceName={name ?? ''}
      resourceLabel="audience"
      title="Delete audience"
      description="This also deletes its signup forms, its campaigns and their reports. It can't be undone. Type the audience name to confirm."
      onConfirm={onConfirm}
      isPending={pending}
    />
  );
}
