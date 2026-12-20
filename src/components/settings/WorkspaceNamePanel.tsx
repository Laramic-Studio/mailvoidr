import { useState, type FormEvent } from 'react';
import { Panel } from '@/components/avara/Panel';
import { PillButton } from '@/components/avara/PillButton';
import { TextField } from '@/components/avara/TextField';
import { useSettingsMutations } from '@/hooks/useSettings';
import { toastError, toastSuccess } from '@/lib/toast';
import type { Workspace } from '@/types';

export function WorkspaceNamePanel({ workspace, canEdit }: { workspace: Workspace; canEdit: boolean }) {
  const { updateWorkspace } = useSettingsMutations();
  const [name, setName] = useState(workspace.name);
  const ready = canEdit && name.trim() !== '' && name.trim() !== workspace.name && !updateWorkspace.isPending;

  const save = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await updateWorkspace.mutateAsync({ workspaceId: workspace.id, name: name.trim() });
      toastSuccess('Workspace renamed.');
    } catch (error) {
      toastError(error, 'Could not rename the workspace.');
    }
  };

  return (
    <Panel title="Workspace name">
      <form onSubmit={save} className="flex flex-wrap items-end gap-3 px-6 pb-6">
        <TextField label="Name" value={name} onChange={setName} disabled={!canEdit} className="min-w-0 flex-1 basis-60" />
        {canEdit && (
          <PillButton type="submit" primary busy={updateWorkspace.isPending} disabled={!ready} className="h-11 px-5">
            Save
          </PillButton>
        )}
      </form>
    </Panel>
  );
}
