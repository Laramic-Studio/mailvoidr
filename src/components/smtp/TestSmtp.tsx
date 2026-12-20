import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmDeleteDialog } from '@/components/ConfirmDeleteDialog';
import { QueryErrorState } from '@/components/QueryErrorState';
import { useSandbox } from '@/hooks/useSandbox';
import { useSmtpActions } from '@/hooks/useSmtpActions';
import { testSettings } from '@/lib/smtp-app-snippets';
import { SmtpSettingsPanels } from './SmtpSettingsPanels';
import { SmtpOff, SmtpSkeleton } from './SmtpState';

/** SMTP that sends to the sandbox inbox. */
export function TestSmtp() {
  const { data, isLoading, isError, error, refetch, isFetching } = useSandbox();
  const actions = useSmtpActions();
  const [replacing, setReplacing] = useState(false);
  const inbox = data?.inbox;

  if (isLoading) return <SmtpSkeleton />;
  if (isError) return <QueryErrorState framed error={error} subject="test SMTP settings" onRetry={() => void refetch()} retrying={isFetching} />;
  if (!inbox) {
    return (
      <SmtpOff
        title="Test SMTP is off"
        description="Turn it on to catch your app's email in a sandbox inbox. Nothing reaches real people."
        action="Turn on test SMTP"
        testId="smtp-test-enable"
        busy={actions.enablingTest}
        onAction={() => void actions.enableTest()}
      />
    );
  }

  return (
    <>
      <SmtpSettingsPanels
        testId="smtp-test"
        settings={testSettings(inbox)}
        description="Email is caught in your sandbox inbox. Nobody receives it."
        replaceLabel="New username and password"
        onReplace={() => setReplacing(true)}
        footer={
          <Link to="/dashboard/inbox" className="font-medium text-foreground underline-offset-4 hover:underline">
            Open sandbox inbox
          </Link>
        }
      />
      <ConfirmDeleteDialog
        open={replacing}
        onOpenChange={setReplacing}
        resourceName={inbox.username}
        resourceLabel="SMTP username"
        title="Replace username and password"
        description="Apps using the current ones stop working until you update them. Type the current SMTP username below to confirm."
        confirmLabel="Replace"
        onConfirm={async () => {
          if (await actions.replaceTest()) setReplacing(false);
        }}
        isPending={actions.replacingTest}
        testId="smtp-test-regenerate-dialog"
      />
    </>
  );
}
