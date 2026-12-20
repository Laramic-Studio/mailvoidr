import { Plus } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { AddIpDialog } from '@/components/ip-whitelist/AddIpDialog';
import { WhitelistCard } from '@/components/ip-whitelist/WhitelistCard';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { PageHeader } from '@/components/PageHeader';
import { useLastValue } from '@/hooks/useLastValue';
import { useSmtpCredentials } from '@/hooks/useSmtpCredentials';
import { useWhitelistActions } from '@/hooks/useWhitelistActions';

export default function WhitelistedIps() {
  const smtp = useSmtpCredentials();
  const actions = useWhitelistActions();
  // Keeps the address in the dialog while it closes.
  const removing = useLastValue(actions.removing);

  return (
    <DashboardLayout>
      <PageHeader
        title="IP whitelist"
        description="Servers here can send from any address over live SMTP, without a verified domain."
        actions={
          smtp.data?.live_sending_enabled && smtp.data.can_manage ? (
            <PillButton primary icon={Plus} data-testid="ip-whitelist-open" onClick={() => actions.setAdding(true)}>
              Add IP
            </PillButton>
          ) : undefined
        }
      />
      <WhitelistCard smtp={smtp} actions={actions} />
      <AddIpDialog actions={actions} />
      <ConfirmDialog
        open={Boolean(actions.removing)}
        onClose={() => actions.setRemoving(null)}
        title={`Remove ${removing?.ip_address ?? ''}?`}
        description="This server can then only send from your verified domains."
        confirmLabel="Remove IP"
        pending={actions.removePending}
        onConfirm={() => void actions.removeIp()}
        confirmTestId="ip-whitelist-delete-confirm"
      />
    </DashboardLayout>
  );
}
