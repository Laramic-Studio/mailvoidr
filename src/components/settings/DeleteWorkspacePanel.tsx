import { useState } from 'react';
import { Panel } from '@/components/avara/Panel';
import { PillButton } from '@/components/avara/PillButton';
import { ConfirmDeleteDialog } from '@/components/ConfirmDeleteDialog';
import { useSettingsMutations } from '@/hooks/useSettings';
import { report } from '@/lib/report';
import type { Workspace } from '@/types';

export function DeleteWorkspacePanel({ workspace }: { workspace: Workspace }) {
  const { deleteWorkspace } = useSettingsMutations();
  const [open, setOpen] = useState(false);

  const remove = async () => {
    const payload = { workspaceId: workspace.id, confirmationName: workspace.name };
    if (await report(() => deleteWorkspace.mutateAsync(payload), 'Workspace deleted.', 'Could not delete the workspace.')) setOpen(false);
  };

  return (
    <>
      <Panel
        title="Delete workspace"
        description="Deletes its domains, inboxes, API keys and everything else in it, for good."
        className="pb-2"
        action={
          <PillButton data-testid="settings-delete-workspace" onClick={() => setOpen(true)} className="text-rose-700 dark:text-rose-400">
            Delete
          </PillButton>
        }
      >
        {null}
      </Panel>
      <ConfirmDeleteDialog
        open={open}
        onOpenChange={setOpen}
        resourceName={workspace.name}
        resourceLabel="workspace"
        title={`Delete ${workspace.name}?`}
        description="This can't be undone. Type the workspace name below to confirm."
        confirmLabel="Delete workspace"
        onConfirm={remove}
        isPending={deleteWorkspace.isPending}
        testId="settings-delete-dialog"
      />
    </>
  );
}
