import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { PageHeader } from '@/components/PageHeader';
import { SmtpOff } from '@/components/smtp/SmtpState';
import { useSmtpActions } from '@/hooks/useSmtpActions';

/** Shown until someone turns the sandbox inbox on. */
export function InboxOff() {
  const { enableTest, enablingTest } = useSmtpActions();

  return (
    <DashboardLayout>
      <PageHeader title="Sandbox inbox" description="Catch the email your app sends while you build." />
      <SmtpOff
        title="Your sandbox inbox is off"
        description="Turn it on to get test SMTP settings for your app. Nothing sent to it reaches real people."
        action="Turn on sandbox inbox"
        testId="inbox-enable"
        busy={enablingTest}
        onAction={() => void enableTest()}
      />
    </DashboardLayout>
  );
}
