import { useState } from 'react';
import { PillTabs } from '@/components/avara/PillTabs';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { PageHeader } from '@/components/PageHeader';
import { ActivityCard } from '@/components/team/ActivityCard';
import { InvitationsCard } from '@/components/team/InvitationsCard';
import { InviteButton } from '@/components/team/InviteButton';
import { MembersCard } from '@/components/team/MembersCard';
import { TeamDialogs } from '@/components/team/TeamDialogs';
import { useTeamInvitations, useTeamMembers } from '@/hooks/useTeam';
import { useTeamActions } from '@/hooks/useTeamActions';
import { useWorkspaces } from '@/hooks/useWorkspaces';

const counted = (label: string, count?: number) => (count ? `${label} (${count})` : label);

export default function Teams() {
  const [tab, setTab] = useState('members');
  const { activeWorkspaceId } = useWorkspaces();
  const members = useTeamMembers(activeWorkspaceId);
  const meta = members.data?.meta;
  const invitations = useTeamInvitations(meta?.can_manage ? activeWorkspaceId : null);
  const actions = useTeamActions(activeWorkspaceId);

  const tabs = [
    { value: 'members', label: counted('Members', members.data?.data.length) },
    ...(meta?.can_manage ? [{ value: 'invitations', label: counted('Invitations', invitations.data?.data.length) }] : []),
    { value: 'activity', label: 'Activity' },
  ];

  return (
    <DashboardLayout>
      <PageHeader
        title="Team"
        description="The people who can work in this workspace."
        actions={<InviteButton meta={meta} onClick={() => actions.setInviting(true)} />}
      />
      <div className="mb-5">
        <PillTabs testId="team-tab" label="Team section" items={tabs} value={tab} onChange={setTab} />
      </div>
      {tab === 'members' && <MembersCard query={members} actions={actions} />}
      {tab === 'invitations' && <InvitationsCard query={invitations} actions={actions} />}
      {tab === 'activity' && <ActivityCard workspaceId={activeWorkspaceId} />}
      {meta && <TeamDialogs meta={meta} actions={actions} />}
    </DashboardLayout>
  );
}
