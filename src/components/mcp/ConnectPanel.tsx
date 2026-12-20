import { useState, type ReactNode } from 'react';
import { ClaudeAI, VisualStudioCode } from 'developer-icons';
import { CopyRow } from '@/components/avara/CopyRow';
import { Panel } from '@/components/avara/Panel';
import { PillTabs } from '@/components/avara/PillTabs';
import { MCP_URL } from '@/lib/mcp';
import { MCP_CLIENTS, type McpClientId } from '@/lib/mcp-clients';
import { ConnectSteps } from './ConnectSteps';

const ICONS: Record<McpClientId, ReactNode> = {
  'claude-ai': <ClaudeAI size={16} />,
  claude: <ClaudeAI size={16} />,
  cursor: (
    <span aria-hidden className="grid h-4 w-4 place-items-center rounded bg-foreground text-[10px] font-semibold text-background">
      C
    </span>
  ),
  vscode: <VisualStudioCode size={16} />,
};

const TABS = MCP_CLIENTS.map(({ id, label }) => ({ value: id, label, icon: ICONS[id] }));

/** Pick an AI app, then follow its steps. */
export function ConnectPanel() {
  const [client, setClient] = useState(MCP_CLIENTS[0]);

  return (
    <Panel title="Connect an app">
      <div data-testid="agent-connect-panel" className="space-y-6 px-6 pb-6">
        <dl className="-mt-2 border-b border-foreground/[0.06] pb-2">
          <CopyRow label="Server URL" value={MCP_URL} />
        </dl>
        <PillTabs testId="mcp-client" label="AI app" items={TABS} value={client.id} onChange={(id) => setClient(MCP_CLIENTS.find((item) => item.id === id) ?? client)} />
        <ConnectSteps client={client} />
        <p className="text-[12.5px] text-muted-foreground">What the app reads here, email content included, is shared with its AI provider.</p>
      </div>
    </Panel>
  );
}
