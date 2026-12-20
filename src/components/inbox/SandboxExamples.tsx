import { useMemo, useState } from 'react';
import { CodePanel } from '@/components/avara/CodePanel';
import { Panel } from '@/components/avara/Panel';
import { PillTabs } from '@/components/avara/PillTabs';
import { buildSmtpTabs } from '@/lib/smtp-snippets';
import type { SandboxInbox } from '@/types';

/** Code that sends a first email to the sandbox, in every language we have. */
export function SandboxExamples({ inbox }: { inbox: SandboxInbox }) {
  const tabs = useMemo(() => buildSmtpTabs({ host: inbox.smtp_host, port: inbox.smtp_port, username: inbox.username, password: inbox.password }, false), [inbox]);
  const [label, setLabel] = useState(tabs[0].label);
  const tab = tabs.find((item) => item.label === label) ?? tabs[0];

  return (
    <Panel title="Send a test email" description="The copied code includes your password">
      <div className="space-y-4 px-6 pb-6">
        <PillTabs testId="code-lang" label="Language" items={tabs.map((item) => ({ value: item.label, label: item.label }))} value={tab.label} onChange={setLabel} />
        <CodePanel code={tab.code} copyText={tab.copyCode} language={tab.language ?? "text"} filename={tab.filename} />
      </div>
    </Panel>
  );
}
