import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useLastValue } from '@/hooks/useLastValue';
import type { TeamActions } from '@/hooks/useTeamActions';
import type { TeamMemberListResponse } from '@/types';
import { InviteDialog } from './InviteDialog';
import { RoleDialog } from './RoleDialog';

/** Every dialog the Team page can open. */
export function TeamDialogs({ meta, actions }: { meta: TeamMemberListResponse['meta']; actions: TeamActions }) {
  const removing = useLastValue(actions.removing);
  const revoking = useLastValue(actions.revoking);

  return (
    <>
      <InviteDialog meta={meta} actions={actions} />
      <RoleDialog roles={meta.assignable_roles} actions={actions} />
      <ConfirmDialog
        open={Boolean(actions.removing)}
        onClose={() => actions.setRemoving(null)}
        title={`Remove ${removing?.name ?? ''}?`}
        description={`${removing?.email ?? ''} loses access to this workspace right away. You can invite them again later.`}
        confirmLabel="Remove"
        pending={actions.removePending}
        onConfirm={() => void actions.remove()}
        confirmTestId="team-remove-confirm"
      />
      <ConfirmDialog
        open={Boolean(actions.revoking)}
        onClose={() => actions.setRevoking(null)}
        title="Cancel this invitation?"
        description={`The link sent to ${revoking?.email ?? ''} stops working.`}
        confirmLabel="Cancel invitation"
        pending={actions.revokePending}
        onConfirm={() => void actions.revoke()}
        confirmTestId="team-revoke-confirm"
      />
    </>
  );
}
