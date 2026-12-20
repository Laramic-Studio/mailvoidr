import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmDeleteDialog } from '@/components/ConfirmDeleteDialog';
import { QueryErrorState } from '@/components/QueryErrorState';
import { useSmtpActions } from '@/hooks/useSmtpActions';
import { useSmtpCredentials } from '@/hooks/useSmtpCredentials';
import { liveSettings } from '@/lib/smtp-app-snippets';
import { SmtpSettingsPanels } from './SmtpSettingsPanels';
import { SmtpOff, SmtpSkeleton } from './SmtpState';

const LINK = 'font-medium text-foreground underline-offset-4 hover:underline';

/** SMTP that delivers to real people. */
export function LiveSmtp() {
  const { data, isLoading, isError, error, refetch, isFetching } = useSmtpCredentials();
  const actions = useSmtpActions();
  const [replacing, setReplacing] = useState(false);

  if (isError) return <QueryErrorState framed error={error} subject="live SMTP settings" onRetry={() => void refetch()} retrying={isFetching} />;
  if (isLoading || !data) return <SmtpSkeleton />;

  const { credential, can_manage: canManage, live_sending_enabled: on } = data;

  if (!on || !credential) {
    const ask = 'Ask a workspace owner or admin to set this up.';
    return (
      <SmtpOff
        title={on ? 'No live SMTP settings yet' : 'Live sending is off'}
        description={!canManage ? ask : on ? 'Create one username and password for everyone in this workspace.' : 'Turn it on to send email to real people.'}
        action={on ? 'Create SMTP settings' : 'Turn on live sending'}
        testId={on ? 'smtp-live-create' : 'smtp-live-enable-inline'}
        busy={actions.enablingLive}
        onAction={canManage ? () => void actions.enableLive() : undefined}
      />
    );
  }

  return (
    <>
      <SmtpSettingsPanels
        testId={`smtp-row-${credential.id}`}
        settings={liveSettings(credential)}
        description={credential.is_active ? 'Email is delivered to real people.' : 'Paused. Email sent with these settings is refused.'}
        replaceLabel="New password"
        onReplace={canManage ? () => setReplacing(true) : undefined}
        footer={
          <>
            Send from a <Link to="/dashboard/domains" className={LINK}>verified domain</Link> or a server on your{' '}
            <Link to="/dashboard/ip-whitelist" className={LINK}>IP whitelist</Link>.
          </>
        }
      />
      <ConfirmDeleteDialog
        open={replacing}
        onOpenChange={setReplacing}
        resourceName={credential.username}
        resourceLabel="SMTP username"
        title="Replace the SMTP password"
        description="Apps using the current password stop sending until you update them. Type the SMTP username below to confirm."
        confirmLabel="Replace password"
        onConfirm={async () => {
          if (await actions.replaceLive(credential.id)) setReplacing(false);
        }}
        isPending={actions.replacingLive}
        testId="smtp-rotate-dialog"
      />
    </>
  );
}
