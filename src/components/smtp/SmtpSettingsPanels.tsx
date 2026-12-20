import { useState, type ReactNode } from 'react';
import { Check, Copy, RefreshCw } from 'lucide-react';
import { CodePanel } from '@/components/avara/CodePanel';
import { CopyRow } from '@/components/avara/CopyRow';
import { Panel } from '@/components/avara/Panel';
import { PillButton } from '@/components/avara/PillButton';
import { PillTabs } from '@/components/avara/PillTabs';
import { useCopy } from '@/hooks/useCopy';
import { appSnippet, envFile, SNIPPETS, type SmtpSettings, type SnippetLanguage } from '@/lib/smtp-app-snippets';

const LANGUAGES = Object.entries(SNIPPETS).map(([value, { label }]) => ({ value, label }));

function ConnectPanel({ settings }: { settings: SmtpSettings }) {
  const [lang, setLang] = useState<SnippetLanguage>('node');
  const { language, filename } = SNIPPETS[lang];

  return (
    <Panel title="Connect your app" description="Keep the password out of your code">
      <div className="space-y-4 px-6 pb-6">
        <PillTabs testId="code-lang" label="Language" items={LANGUAGES} value={lang} onChange={(value) => setLang(value as SnippetLanguage)} />
        <CodePanel code={appSnippet(lang, settings)} language={language} filename={filename} />
      </div>
    </Panel>
  );
}

/** The settings to paste into an app, next to code that uses them. */
export function SmtpSettingsPanels({
  settings,
  description,
  replaceLabel,
  onReplace,
  footer,
  examples,
  testId,
}: {
  settings: SmtpSettings;
  description: string;
  replaceLabel?: string;
  /** Left out for people who may not change the password. */
  onReplace?: () => void;
  footer?: ReactNode;
  /** Replaces the usual code examples. */
  examples?: ReactNode;
  testId: string;
}) {
  const { copied, copy } = useCopy();
  const { host, port, otherPorts, username, password, live } = settings;

  return (
    <div data-testid={testId} className="grid items-start gap-4 lg:gap-5 xl:grid-cols-2">
      <Panel title="SMTP settings" description={description}>
        <dl className="divide-y divide-foreground/[0.06] px-6">
          <CopyRow label="Host" value={host} />
          <CopyRow label="Port" value={String(port)} />
          {otherPorts.length > 0 && <CopyRow label="Other ports" value={otherPorts.join(', ')} />}
          <CopyRow label="Username" value={username} />
          {password ? (
            <CopyRow secret label="Password" value={password} />
          ) : (
            <div className="flex min-h-12 items-center gap-4 text-[13px]">
              <dt className="w-[5.5rem] shrink-0 text-muted-foreground">Password</dt>
              <dd className="text-muted-foreground">Only owners and admins can see this</dd>
            </div>
          )}
        </dl>
        <div className="flex flex-wrap gap-2 px-6 pb-5 pt-4 empty:p-0 empty:pb-2">
          {password && (
            <PillButton icon={copied ? Check : Copy} onClick={() => void copy(envFile(settings))}>
              {copied ? 'Copied' : 'Copy as .env'}
            </PillButton>
          )}
          {onReplace && (
            <PillButton icon={RefreshCw} data-testid={live ? 'smtp-rotate' : 'smtp-test-regenerate'} onClick={onReplace}>
              {replaceLabel}
            </PillButton>
          )}
        </div>
        {footer && <div className="mx-6 border-t border-foreground/[0.06] py-4 text-[13px] text-muted-foreground">{footer}</div>}
      </Panel>
      {examples ?? <ConnectPanel settings={settings} />}
    </div>
  );
}
