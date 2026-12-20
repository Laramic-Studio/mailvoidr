import { useState, type FormEvent } from 'react';
import { PillButton } from '@/components/avara/PillButton';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useLastValue } from '@/hooks/useLastValue';
import type { TeamActions } from '@/hooks/useTeamActions';
import type { TeamMember, WorkspaceRoleOption } from '@/types';
import { RolePicker } from './RolePicker';

function RoleForm({ member, roles, actions }: { member: TeamMember; roles: WorkspaceRoleOption[]; actions: TeamActions }) {
  const [role, setRole] = useState(member.role);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void actions.saveRole(role);
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>Change role</DialogTitle>
        <DialogDescription className="text-[13px] [overflow-wrap:anywhere]">
          {member.name} · {member.email}
        </DialogDescription>
      </DialogHeader>
      <RolePicker testId="team-manage-role" roles={roles} value={role} onChange={setRole} />
      <DialogFooter>
        <PillButton onClick={() => actions.setManaging(null)}>Cancel</PillButton>
        <PillButton type="submit" primary data-testid="team-manage-submit" busy={actions.rolePending} disabled={actions.rolePending || role === member.role}>
          Save role
        </PillButton>
      </DialogFooter>
    </form>
  );
}

export function RoleDialog({ roles, actions }: { roles: WorkspaceRoleOption[]; actions: TeamActions }) {
  const member = useLastValue(actions.managing);

  return (
    <Dialog open={Boolean(actions.managing)} onOpenChange={(open) => !open && actions.setManaging(null)}>
      <DialogContent data-testid="team-manage-modal" className="max-w-md">
        {member && <RoleForm key={member.id} member={member} roles={roles} actions={actions} />}
      </DialogContent>
    </Dialog>
  );
}
