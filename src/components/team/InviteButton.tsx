import { UserPlus } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { DisabledWithTooltip } from '@/components/DisabledWithTooltip';
import type { TeamMemberListResponse } from '@/types';

/** Opens the invite dialog, or says why inviting is not possible. Hidden from people who may never invite. */
export function InviteButton({ meta, onClick }: { meta?: TeamMemberListResponse['meta']; onClick: () => void }) {
  if (!meta || !(meta.can_manage || meta.can_invite)) return null;

  const button = (
    <PillButton primary icon={UserPlus} data-testid="team-invite" disabled={!meta.can_invite} onClick={onClick}>
      Invite people
    </PillButton>
  );

  return meta.can_invite ? button : <DisabledWithTooltip tooltip={meta.invite_blocked_reason ?? 'Your current plan has no room for more members.'}>{button}</DisabledWithTooltip>;
}
