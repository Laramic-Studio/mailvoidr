import { useState } from 'react';
import { Bot } from 'lucide-react';
import { CodeBlock } from '@/components/CodeBlock';
import { MCP_OAUTH_ENABLED, MCP_URL } from '@/lib/mcp';

const KEY_PLACEHOLDER = 'mvdr_test_YOUR_KEY';

const CLIENT_TABS = [
  ...(MCP_OAUTH_ENABLED ? [{ id: 'claude-ai', label: 'Claude.ai' }] : []),
  { id: 'claude', label: 'Claude Code' },
  { id: 'cursor', label: 'Cursor' },
  { id: 'vscode', label: 'VS Code' },
];

function snippetFor(client: string, url: string): { code: string; language: string; filename?: string } {
  if (client === 'claude-ai') {
    return {
      language: 'text',
      code: `Settings → Connectors → Add custom connector\n\nName:  MailVoidr\nURL:   ${url}\n\nThen click Connect and allow access. No API key needed.`,
    };
  }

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
        {
          servers: {
            mailvoidr: { type: 'http', url, headers: { Authorization: `Bearer ${KEY_PLACEHOLDER}` } },
          },
        },
        null,
        2,
      ),
    };
  }

  return {
    language: 'bash',
    code: `claude mcp add --transport http mailvoidr ${url} \\\n  --header "Authorization: Bearer ${KEY_PLACEHOLDER}"`,
  };
}

export function AgentConnectPanel() {
  const [client, setClient] = useState(CLIENT_TABS[0].id);
  const url = MCP_URL;
  const snippet = snippetFor(client, url);

  return (
    <section className="mt-10 border border-border bg-card p-5" data-testid="agent-connect-panel">
      <div className="mb-1 flex items-center gap-2">
        <Bot className="h-4 w-4 text-muted-foreground" />
        <h2 className="text-[15px] font-medium">Connect your AI agent</h2>
      </div>
      <p className="mb-4 max-w-2xl text-[13px] text-muted-foreground">
        Let Claude, Cursor or any MCP client send test emails to your sandbox and read them back, including spam
        score and HTML issues. Use a <span className="font-medium text-foreground">test key</span>: it can only
        reach your sandbox. Replace <code className="font-mono text-[12px]">{KEY_PLACEHOLDER}</code> with your key.
      </p>

      <CodeBlock
        code={snippet.code}
        language={snippet.language}
        filename={snippet.filename}
        tabs={CLIENT_TABS}
        activeTab={client}
        onTabChange={setClient}
      />

      <p className="mt-3 text-[12px] text-muted-foreground">
        Server URL: <code className="font-mono">{url}</code>. Anything the tools return (email content included) is
        shared with your AI provider.
      </p>
    </section>
  );
}
