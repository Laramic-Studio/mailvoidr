import { UserCog, UserMinus } from 'lucide-react';
import type { DataColumn } from '@/components/avara/DataTable';
import { IconAction } from '@/components/avara/IconAction';
import { SearchField } from '@/components/avara/SearchField';
import { TableCard } from '@/components/avara/TableCard';
import { EmptyState } from '@/components/EmptyState';
import { useAuth } from '@/hooks/useAuth';
import { useListFilter } from '@/hooks/useListFilter';
import type { useTeamMembers } from '@/hooks/useTeam';
import type { TeamActions } from '@/hooks/useTeamActions';
import { formatShortDate } from '@/lib/newsletter/format';
import { formatRelativeTime } from '@/lib/relative-time';
import type { TeamMember } from '@/types';
import { Person } from './Person';

const muted = (text: string) => <span className="whitespace-nowrap text-muted-foreground">{text}</span>;

const COLUMNS: DataColumn<TeamMember>[] = [
  {
    key: 'member',
    header: 'Member',
    className: 'w-full max-w-0 sm:w-1/2',
    cell: (row) => <Person name={row.name} email={row.email} phoneNote={row.role_label} />,
  },
  { key: 'role', header: 'Role', className: 'hidden sm:table-cell', cell: (row) => <span className="whitespace-nowrap">{row.role_label}</span> },
  { key: 'joined', header: 'Joined', className: 'hidden md:table-cell', cell: (row) => muted(formatShortDate(row.joined_at)) },
  { key: 'active', header: 'Last active', className: 'hidden lg:table-cell', cell: (row) => muted(formatRelativeTime(row.last_active_at)) },
];

const textOf = (row: TeamMember) => `${row.name} ${row.email}`;
const roleOf = (row: TeamMember) => row.role;

export function MembersCard({ query, actions }: { query: ReturnType<typeof useTeamMembers>; actions: TeamActions }) {
  const { user } = useAuth();
  const members = query.data?.data ?? [];
  const filter = useListFilter(members, textOf, roleOf);
  const canManage = query.data?.meta.can_manage ?? false;

  const manage: DataColumn<TeamMember> = {
    key: 'manage',
    header: <span className="sr-only">Actions</span>,
    className: 'w-24 text-right',
    cell: (row) =>
      row.role !== 'owner' &&
      row.id !== String(user?.id) && (
        <span className="inline-flex">
          <IconAction icon={UserCog} label={`Change role of ${row.name}`} data-testid={`team-manage-${row.id}`} onClick={() => actions.setManaging(row)} />
          <IconAction icon={UserMinus} label={`Remove ${row.name}`} data-testid={`team-remove-${row.id}`} onClick={() => actions.setRemoving(row)} />
        </span>
      ),
  };

  return (
    <TableCard
      subject="members"
      query={query}
      toolbar={members.length > 5 && <SearchField testId="team-search" value={filter.search} onChange={filter.setSearch} placeholder="Search by name or email" className="md:max-w-md" />}
      rows={filter.visible}
      columns={canManage ? [...COLUMNS, manage] : COLUMNS}
      rowTestId={(row) => `team-member-${row.id}`}
      filtered={filter.active}
      onClearFilters={filter.clear}
      empty={<EmptyState art="team" title="No members yet" />}
    />
  );
}
