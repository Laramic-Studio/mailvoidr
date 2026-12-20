import { useState } from 'react';
import { useTeamMutations } from '@/hooks/useTeam';
import type { InviteTeamMembersPayload } from '@/lib/api/team';
import { report } from '@/lib/report';
import { toastError, toastFailure, toastSuccess } from '@/lib/toast';
import type { TeamInvitation, TeamMember } from '@/types';

/** Inviting, changing and removing people, and which dialog is open. */
export function useTeamActions(workspaceId: string | null) {
  const { invite, updateRole, removeMember, revokeInvitation, resendInvitation } = useTeamMutations(workspaceId);
  const [inviting, setInviting] = useState(false);
  const [managing, setManaging] = useState<TeamMember | null>(null);
  const [removing, setRemoving] = useState<TeamMember | null>(null);
  const [revoking, setRevoking] = useState<TeamInvitation | null>(null);

  async function sendInvites(payload: InviteTeamMembersPayload) {
    try {
      const { message, invited, skipped } = await invite.mutateAsync(payload);
      setInviting(false);
      if (invited > 0) toastSuccess(message);
      if (skipped.length > 0) toastFailure(`Already invited or on the team: ${skipped.join(', ')}`);
      else if (invited === 0) toastFailure(message);
    } catch (error) {
      toastError(error, 'Could not send invitations.');
    }
  }

  async function saveRole(role: string) {
    if (!managing) return;
    if (await report(() => updateRole.mutateAsync({ userId: managing.id, role }), 'Role changed.', 'Could not change the role.')) setManaging(null);
  }

  async function remove() {
    if (!removing) return;
    if (await report(() => removeMember.mutateAsync(removing.id), 'Member removed.', 'Could not remove this member.')) setRemoving(null);
  }

  async function revoke() {
    if (!revoking) return;
    if (await report(() => revokeInvitation.mutateAsync(revoking.id), 'Invitation cancelled.', 'Could not cancel this invitation.')) setRevoking(null);
  }

  return {
    inviting, setInviting, sendInvites, invitePending: invite.isPending,
    managing, setManaging, saveRole, rolePending: updateRole.isPending,
    removing, setRemoving, remove, removePending: removeMember.isPending,
    revoking, setRevoking, revoke, revokePending: revokeInvitation.isPending,
    resend: (id: string) => void report(() => resendInvitation.mutateAsync(id), 'Invitation sent again.', 'Could not resend the invitation.'),
    resendingId: resendInvitation.isPending ? resendInvitation.variables : null,
  };
}

export type TeamActions = ReturnType<typeof useTeamActions>;
