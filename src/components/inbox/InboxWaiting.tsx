import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { PageHeader } from '@/components/PageHeader';
import { SandboxExamples } from '@/components/inbox/SandboxExamples';
import { SmtpSettingsPanels } from '@/components/smtp/SmtpSettingsPanels';
import { testSettings } from '@/lib/smtp-app-snippets';
import type { SandboxInbox } from '@/types';

/** An inbox with nothing in it yet: what to put in the app so the first email arrives. */
export function InboxWaiting({ inbox }: { inbox: SandboxInbox }) {
  return (
    <DashboardLayout>
      <PageHeader title="Sandbox inbox" description="No emails yet. Send one from your app with these settings and it shows up here right away." />
      <SmtpSettingsPanels
        testId="inbox-connect-panel"
        settings={testSettings(inbox)}
        description="Email is caught here. Nobody receives it."
        examples={<SandboxExamples inbox={inbox} />}
      />
    </DashboardLayout>
  );
}
