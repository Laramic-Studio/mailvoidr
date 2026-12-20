import { useState } from 'react';
import { Panel } from '@/components/avara/Panel';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { FormSelect } from '@/components/form/FormSelect';
import { Switch } from '@/components/ui/switch';
import { useSettingsMutations } from '@/hooks/useSettings';
import { report } from '@/lib/report';
import type { SettingsSnapshot, WorkspaceSettings as Rules } from '@/types';
import { DeleteWorkspacePanel } from './DeleteWorkspacePanel';
import { SettingRow } from './SettingRow';
import { WorkspaceNamePanel } from './WorkspaceNamePanel';

const ROLES = [
  { value: 'developer', label: 'Developer' },
  { value: 'admin', label: 'Admin' },
  { value: 'viewer', label: 'Viewer' },
];

/** The workspace's name, its team rules, and deleting it. Only the owner can change any of it. */
export function WorkspaceSettings({ settings }: { settings: SettingsSnapshot }) {
  const { updateWorkspaceSettings } = useSettingsMutations();
  const [confirming, setConfirming] = useState(false);
  const { workspace } = settings;
  if (!workspace) return <p className="text-[13.5px] text-muted-foreground">Choose a workspace first.</p>;

  const isOwner = workspace.role === 'owner';
  const saving = updateWorkspaceSettings.isPending;
  // While a change saves, show it; afterwards the server's answer is already in `settings`.
  const rules: Rules = { ...settings.workspace_settings, ...(saving ? updateWorkspaceSettings.variables : {}) };
  const locked = !isOwner || saving;

  // The server resets any rule that is left out, so every save carries all of them.
  const change = (next: Partial<Rules>) =>
    report(
      () =>
        updateWorkspaceSettings.mutateAsync({
          workspaceId: workspace.id,
          require_two_factor: rules.require_two_factor,
          allow_public_invites: rules.allow_public_invites,
          default_member_role: rules.default_member_role,
          ...next,
        }),
      'Workspace saved.',
      'Could not save the workspace.',
    );

  return (
    <>
      <WorkspaceNamePanel key={workspace.name} workspace={workspace} canEdit={isOwner} />
      <Panel title="Team rules" description={isOwner ? 'These apply to everyone in the workspace' : 'Only the workspace owner can change these'}>
        <div className="pb-2">
          <SettingRow title="Role for new members" description="Already chosen when someone sends an invite">
            <FormSelect className="w-36 sm:w-44" ariaLabel="Role for new members" value={rules.default_member_role} disabled={locked} onValueChange={(role) => void change({ default_member_role: role })} options={ROLES} />
          </SettingRow>
          <SettingRow title="Require two-factor" description="Members without it can't use the workspace until they turn it on">
            <Switch
              aria-label="Require two-factor"
              data-testid="toggle-require-two-factor"
              checked={rules.require_two_factor}
              disabled={locked}
              onCheckedChange={(on) => (on ? setConfirming(true) : void change({ require_two_factor: false }))}
            />
          </SettingRow>
          <SettingRow title="Let members invite people" description="Developers and billing managers can invite without asking an admin">
            <Switch aria-label="Let members invite people" data-testid="toggle-member-invites" checked={rules.allow_public_invites} disabled={locked} onCheckedChange={(on) => void change({ allow_public_invites: on })} />
          </SettingRow>
        </div>
      </Panel>
      {isOwner && <DeleteWorkspacePanel workspace={workspace} />}
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Require two-factor for everyone?"
        description="Members who don't have it on lose access to this workspace until they turn it on. You are not affected."
        confirmLabel="Require it"
        pending={saving}
        onConfirm={() => void change({ require_two_factor: true }).then((saved) => saved && setConfirming(false))}
      />
    </>
  );
}
