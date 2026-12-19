import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy } from 'lucide-react';
import { ClaudeAI, VisualStudioCode } from 'developer-icons';
import { CodeBlock } from '@/components/CodeBlock';
import { MCP_OAUTH_ENABLED, MCP_URL } from '@/lib/mcp';
import { cn } from '@/lib/utils';

const KEY_PLACEHOLDER = 'mailvoidr_test_YOUR_KEY';

type ClientId = 'claude-ai' | 'claude' | 'cursor' | 'vscode';

const CLIENTS: { id: ClientId; label: string; icon: ReactNode; oauth?: boolean }[] = [
  ...(MCP_OAUTH_ENABLED
    ? [{ id: 'claude-ai' as const, label: 'Claude.ai', icon: <ClaudeAI size={18} />, oauth: true }]
    : []),
  { id: 'claude', label: 'Claude Code', icon: <ClaudeAI size={18} /> },
  {
    id: 'cursor',
    label: 'Cursor',
    icon: <span className="grid h-[18px] w-[18px] place-items-center rounded bg-foreground text-[11px] font-semibold text-background">C</span>,
  },
  { id: 'vscode', label: 'VS Code', icon: <VisualStudioCode size={18} /> },
];

function configFor(client: ClientId, url: string): { code: string; language: string; filename?: string } {
  if (client === 'cursor') {
    return {
      language: 'json',
      filename: '~/.cursor/mcp.json',
      code: JSON.stringify(
        { mcpServers: { mailvoidr: { url, headers: { Authorization: `Bearer ${KEY_PLACEHOLDER}` } } } },
        null,
        2,
      ),
    };
  }
  if (client === 'vscode') {
    return {
      language: 'json',
      filename: '.vscode/mcp.json',
      code: JSON.stringify(
        { servers: { mailvoidr: { type: 'http', url, headers: { Authorization: `Bearer ${KEY_PLACEHOLDER}` } } } },
        null,
        2,
      ),
    };
  }
  return {
    language: 'bash',
    filename: 'Terminal',
    code: `claude mcp add --transport http mailvoidr ${url} \\\n  --header "Authorization: Bearer ${KEY_PLACEHOLDER}"`,
  };
}

/** A copy-to-clipboard button that shows a tick for a moment. */
export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          /* clipboard blocked */
        }
      }}
      aria-label={copied ? 'Copied' : label}
      className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 text-[12px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? 'Copied' : label}
    </button>
  );
}

function Step({ n, title, children }: { n: number; title: string; children?: ReactNode }) {
  return (
    <li className="relative grid grid-cols-[28px_minmax(0,1fr)] gap-3 pb-6 last:pb-0">
      <span
        aria-hidden
        className="absolute left-[13.5px] top-8 bottom-1 w-px bg-border [li:last-child>&]:hidden"
      />
      <span className="grid h-7 w-7 place-items-center rounded-full border border-border bg-background font-mono text-[12px] text-muted-foreground">
        {n}
      </span>
      <div className="min-w-0 pt-1">
        <p className="text-[14px] font-medium text-foreground">{title}</p>
        {children ? <div className="mt-2 text-[13px] text-muted-foreground">{children}</div> : null}
      </div>
    </li>
  );
}

/** Pick your AI app, then follow its steps. */
export function AgentConnectPanel() {
  const [client, setClient] = useState<ClientId>(CLIENTS[0].id);
  const picked = CLIENTS.find((c) => c.id === client) ?? CLIENTS[0];
  const config = configFor(client, MCP_URL);

  return (
    <section className="rounded-xl border border-border bg-card" data-testid="agent-connect-panel">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <h2 className="text-[15px] font-medium">Connect an app</h2>
        <div role="tablist" aria-label="AI app" className="flex flex-wrap gap-1.5">
          {CLIENTS.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={c.id === client}
              onClick={() => setClient(c.id)}
              className={cn(
                'inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-[13px] transition-colors',
                c.id === client
                  ? 'border-primary/50 bg-primary/[0.06] text-foreground'
                  : 'border-border text-muted-foreground hover:border-foreground/20 hover:text-foreground',
              )}
            >
              {c.icon}
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <ol className="px-5 py-6">
        {picked.oauth ? (
          <>
            <Step n={1} title="Open Settings → Connectors → Add custom connector" />
            <Step n={2} title="Name it MailVoidr and paste this URL">
              <div className="flex items-center gap-2 rounded-lg border border-border bg-background py-1 pl-3 pr-1">
                <code className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-foreground">{MCP_URL}</code>
                <CopyButton text={MCP_URL} />
              </div>
            </Step>
            <Step n={3} title="Click Connect and allow access">
              You sign in to MailVoidr and pick what it may do. No API key needed.
            </Step>
          </>
        ) : (
          <>
            <Step n={1} title="Create a test key">
              A test key only reaches your sandbox, so nothing goes to real people.{' '}
              <Link to="/dashboard/api-keys" className="text-foreground underline underline-offset-4 hover:text-primary">
                Go to API keys
              </Link>
            </Step>
            <Step n={2} title={`Add MailVoidr to ${picked.label}`}>
              <p className="mb-2">
                Replace <code className="font-mono text-[12px] text-foreground">{KEY_PLACEHOLDER}</code> with your key.
              </p>
              <CodeBlock code={config.code} language={config.language} filename={config.filename} />
            </Step>
            <Step n={3} title="Ask it something">Try one of the prompts on the right.</Step>
          </>
        )}
      </ol>

      <p className="border-t border-border px-5 py-3 text-[12px] text-muted-foreground">
        Anything the tools return, email content included, is shared with your AI provider.
      </p>
    </section>
  );
}
