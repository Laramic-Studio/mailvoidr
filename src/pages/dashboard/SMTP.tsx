import { useState } from 'react';
import { PillTabs } from '@/components/avara/PillTabs';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { PageHeader } from '@/components/PageHeader';
import { LiveSmtp } from '@/components/smtp/LiveSmtp';
import { TestSmtp } from '@/components/smtp/TestSmtp';

const MODES = [
  { value: 'test', label: 'Test' },
  { value: 'live', label: 'Live' },
];

export default function SMTP() {
  const [mode, setMode] = useState('test');

  return (
    <DashboardLayout>
      <PageHeader
        title="SMTP"
        description="Put these settings in your app to send its email through MailVoidr."
        actions={<PillTabs testId="smtp-tab" label="Test or live" items={MODES} value={mode} onChange={setMode} />}
      />
      {mode === 'live' ? <LiveSmtp /> : <TestSmtp />}
    </DashboardLayout>
  );
}
