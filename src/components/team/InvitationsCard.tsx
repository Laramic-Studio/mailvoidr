import { Send, X } from 'lucide-react';
import type { DataColumn } from '@/components/avara/DataTable';
import { IconAction } from '@/components/avara/IconAction';
import { TableCard } from '@/components/avara/TableCard';
import { EmptyState } from '@/components/EmptyState';
import type { useTeamInvitations } from '@/hooks/useTeam';
import type { TeamActions } from '@/hooks/useTeamActions';
import { formatRelativeTime } from '@/lib/relative-time';
import type { TeamInvitation } from '@/types';
import { Person } from './Person';

function expiry(value: string | null) {
  if (!value) return '—';
  const days = Math.ceil((new Date(value).getTime() - Date.now()) / 86_400_000);
  if (days <= 0) return 'Expired';
  return days === 1 ? 'In 1 day' : `In ${days} days`;
}

const expiryNote = (value: string | null) => {
  const text = expiry(value);
  return text === 'Expired' ? text : `Expires ${text.toLowerCase()}`;
};

const muted = (text: string) => <span className="whitespace-nowrap text-muted-foreground">{text}</span>;

const COLUMNS: DataColumn<TeamInvitation>[] = [
  { key: 'person', header: 'Invited', className: 'w-full max-w-0 sm:w-1/2', cell: (row) => <Person name={row.name} email={row.email} phoneNote={`${row.role_label} · ${expiryNote(row.expires_at)}`} /> },
  { key: 'role', header: 'Role', className: 'hidden sm:table-cell', cell: (row) => <span className="whitespace-nowrap">{row.role_label}</span> },
  { key: 'sent', header: 'Sent', className: 'hidden md:table-cell', cell: (row) => muted(formatRelativeTime(row.invited_at)) },
  { key: 'expires', header: 'Expires', className: 'hidden sm:table-cell', cell: (row) => muted(expiry(row.expires_at)) },
];

/** People who were invited but have not joined yet. */
export function InvitationsCard({ query, actions }: { query: ReturnType<typeof useTeamInvitations>; actions: TeamActions }) {
  const manage: DataColumn<TeamInvitation> = {
    key: 'manage',
    header: <span className="sr-only">Actions</span>,
    className: 'w-24 text-right',
    cell: (row) => {
      const busy = actions.resendingId === row.id;
      return (
        <span className="inline-flex">
          <IconAction icon={Send} busy={busy} disabled={busy} label={`Resend to ${row.email}`} data-testid={`team-resend-${row.id}`} onClick={() => actions.resend(row.id)} />
          <IconAction icon={X} label={`Cancel invitation for ${row.email}`} data-testid={`team-revoke-${row.id}`} onClick={() => actions.setRevoking(row)} />
        </span>
      );
    },
  };

  return (
    <TableCard
      subject="invitations"
      query={query}
      rows={query.data?.data ?? []}
      columns={[...COLUMNS, manage]}
      empty={<EmptyState art="team" testId="team-invitations-empty" title="No one is waiting" description="People you invite show here until they join." />}
    />
  );
}
