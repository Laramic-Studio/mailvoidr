import { useState, type FormEvent } from 'react';
import { PillButton } from '@/components/avara/PillButton';
import { FIELD } from '@/components/avara/TextField';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { TeamActions } from '@/hooks/useTeamActions';
import { cn } from '@/lib/utils';
import type { TeamMemberListResponse } from '@/types';
import { RolePicker } from './RolePicker';

const parseEmails = (raw: string) => [...new Set(raw.split(/[\s,;]+/).map((email) => email.trim().toLowerCase()).filter(Boolean))];

function InviteForm({ meta, actions }: { meta: TeamMemberListResponse['meta']; actions: TeamActions }) {
  const [text, setText] = useState('');
  // A plan without roles only allows the one it lists, whatever the workspace default says.
  const [role, setRole] = useState(
    meta.can_manage && !meta.assignable_roles.some((option) => option.value === meta.default_member_role)
      ? (meta.assignable_roles[0]?.value ?? meta.default_member_role)
      : meta.default_member_role,
  );
  const emails = parseEmails(text);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (emails.length > 0) void actions.sendInvites({ emails, role });
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>Invite people</DialogTitle>
        <DialogDescription className="text-[13px]">Each person gets an email with a link to join.</DialogDescription>
      </DialogHeader>
      <label className="block text-[13px]">
        Email addresses
        <textarea
          data-testid="team-invite-emails"
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={3}
          placeholder="ada@company.com, grace@company.com"
          className={cn(FIELD, 'mt-1.5 resize-none')}
        />
      </label>
      <RolePicker testId="team-invite-role" roles={meta.assignable_roles} value={role} onChange={setRole} locked={!meta.can_manage} />
      <DialogFooter>
        <PillButton onClick={() => actions.setInviting(false)}>Cancel</PillButton>
        <PillButton type="submit" primary data-testid="team-invite-submit" busy={actions.invitePending} disabled={actions.invitePending || emails.length === 0}>
          {emails.length > 1 ? `Send ${emails.length} invites` : 'Send invite'}
        </PillButton>
      </DialogFooter>
    </form>
  );
}

export function InviteDialog({ meta, actions }: { meta: TeamMemberListResponse['meta']; actions: TeamActions }) {
  return (
    <Dialog open={actions.inviting} onOpenChange={actions.setInviting}>
      <DialogContent data-testid="team-invite-modal" className="max-w-md">
        <InviteForm meta={meta} actions={actions} />
      </DialogContent>
    </Dialog>
  );
}
