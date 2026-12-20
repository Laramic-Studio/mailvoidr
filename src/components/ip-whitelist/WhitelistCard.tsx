import { Plus, Trash2 } from 'lucide-react';
import type { DataColumn } from '@/components/avara/DataTable';
import { IconAction } from '@/components/avara/IconAction';
import { PillButton } from '@/components/avara/PillButton';
import { PillLink } from '@/components/avara/PillLink';
import { TableCard } from '@/components/avara/TableCard';
import { TRAY } from '@/components/avara/styles';
import { EmptyState } from '@/components/EmptyState';
import type { useSmtpCredentials } from '@/hooks/useSmtpCredentials';
import type { WhitelistActions } from '@/hooks/useWhitelistActions';
import { useWhitelistedIps } from '@/hooks/useWhitelistedIps';
import type { WhitelistedSendingIp } from '@/types';

const added = (value: string | null) => (value ? new Date(value).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

const COLUMNS: DataColumn<WhitelistedSendingIp>[] = [
  {
    key: 'ip',
    header: 'IP address',
    cell: (row) => (
      <>
        <span className="break-all font-code text-[13px] font-medium">{row.ip_address}</span>
        {/* Phones have no room for a Name column. */}
        {row.label && <span className="mt-0.5 block text-[12.5px] text-muted-foreground sm:hidden">{row.label}</span>}
      </>
    ),
  },
  { key: 'name', header: 'Name', className: 'hidden w-2/5 max-w-0 sm:table-cell', cell: (row) => <span className="block truncate text-muted-foreground">{row.label ?? '—'}</span> },
  { key: 'added', header: 'Added', className: 'hidden sm:table-cell', cell: (row) => <span className="text-muted-foreground">{added(row.created_at)}</span> },
];

/** The servers that may send from any address. `smtp` says whether live sending is on and who may edit. */
export function WhitelistCard({ smtp, actions }: { smtp: ReturnType<typeof useSmtpCredentials>; actions: WhitelistActions }) {
  const ips = useWhitelistedIps(smtp.data?.live_sending_enabled ?? false);
  const canManage = smtp.data?.can_manage ?? false;

  if (smtp.data && !smtp.data.live_sending_enabled) {
    return (
      <div className={TRAY}>
        <EmptyState
          art="door"
          testId="ip-whitelist-live-required"
          title="Turn on live sending first"
          description="The whitelist works with your live SMTP settings."
          action={<PillLink to="/dashboard/smtp" tone="primary">Go to SMTP</PillLink>}
        />
      </div>
    );
  }

  const remove: DataColumn<WhitelistedSendingIp> = {
    key: 'remove',
    header: <span className="sr-only">Actions</span>,
    className: 'w-12 text-right',
    cell: (row) => <IconAction icon={Trash2} label={`Remove ${row.ip_address}`} data-testid={`ip-whitelist-delete-${row.id}`} onClick={() => actions.setRemoving(row)} />,
  };

  return (
    <TableCard
      subject="IP addresses"
      query={smtp.isError ? smtp : ips}
      rows={ips.data?.data ?? []}
      columns={canManage ? [...COLUMNS, remove] : COLUMNS}
      rowTestId={(row) => `ip-whitelist-row-${row.id}`}
      empty={
        <EmptyState
          art="domain"
          testId="ip-whitelist-empty"
          title="No servers yet"
          description={canManage ? "Add your server's public IP to send from any address, without DNS records." : 'Ask a workspace owner or admin to add your server.'}
          action={
            canManage && (
              <PillButton primary icon={Plus} onClick={() => actions.setAdding(true)}>
                Add IP
              </PillButton>
            )
          }
        />
      }
    />
  );
}
