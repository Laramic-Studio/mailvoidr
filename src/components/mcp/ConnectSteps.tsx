import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CodePanel } from '@/components/avara/CodePanel';
import { WELL } from '@/components/avara/styles';
import { KEY_PLACEHOLDER, type MCP_CLIENTS } from '@/lib/mcp-clients';
import { cn } from '@/lib/utils';

function Step({ n, title, children }: { n: number; title: string; children?: ReactNode }) {
  return (
    <li className="flex gap-3.5">
      <span aria-hidden className={cn('grid h-7 w-7 shrink-0 place-items-center rounded-full text-[12.5px] font-medium tabular-nums', WELL)}>
        {n}
      </span>
      <div className="min-w-0 flex-1 pt-1 text-[13px] text-muted-foreground">
        <p className="text-[14px] font-medium text-foreground">{title}</p>
        {children && <div className="mt-1.5">{children}</div>}
      </div>
    </li>
  );
}

/** What to do in the chosen app, in order. */
export function ConnectSteps({ client: { label, config } }: { client: (typeof MCP_CLIENTS)[number] }) {
  if (!config) {
    return (
      <ol className="space-y-6">
        <Step n={1} title={`In ${label}, open Settings → Connectors → Add custom connector`} />
        <Step n={2} title="Name it MailVoidr and paste the server URL above" />
        <Step n={3} title="Click Connect and allow access">
          Sign in to MailVoidr and pick what it may do. No API key needed.
        </Step>
      </ol>
    );
  }

  return (
    <ol className="space-y-6">
      <Step n={1} title="Create a test key">
        <Link to="/dashboard/api-keys" className="font-medium text-foreground underline underline-offset-4">
          Go to API keys
        </Link>
        . A test key can’t send real email.
      </Step>
      <Step n={2} title={`Add MailVoidr to ${label}`}>
        <p>
          Replace <code className="font-code text-[12.5px] text-foreground">{KEY_PLACEHOLDER}</code> with your key.
        </p>
        <CodePanel className="mt-3" code={config.code} language={config.language} filename={config.filename} />
      </Step>
      <Step n={3} title="Ask it something">Try one of the prompts on this page.</Step>
    </ol>
  );
}
