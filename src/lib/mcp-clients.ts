import { MCP_OAUTH_ENABLED, MCP_URL } from '@/lib/mcp';

export const KEY_PLACEHOLDER = 'mailvoidr_test_YOUR_KEY';

export type McpClientId = 'claude-ai' | 'claude' | 'cursor' | 'vscode';

const AUTH = { Authorization: `Bearer ${KEY_PLACEHOLDER}` };
const json = (value: unknown) => JSON.stringify(value, null, 2);

interface ClientConfig {
  code: string;
  language: string;
  filename: string;
}

/** The apps we have steps for. Without a `config`, the app signs in and needs no key. */
export const MCP_CLIENTS: { id: McpClientId; label: string; config?: ClientConfig }[] = [
  ...(MCP_OAUTH_ENABLED ? [{ id: 'claude-ai' as const, label: 'Claude.ai' }] : []),
  {
    id: 'claude',
    label: 'Claude Code',
    config: {
      language: 'bash',
      filename: 'Terminal',
      code: `claude mcp add --transport http mailvoidr ${MCP_URL} \\\n  --header "Authorization: Bearer ${KEY_PLACEHOLDER}"`,
    },
  },
  {
    id: 'cursor',
    label: 'Cursor',
    config: { language: 'json', filename: '~/.cursor/mcp.json', code: json({ mcpServers: { mailvoidr: { url: MCP_URL, headers: AUTH } } }) },
  },
  {
    id: 'vscode',
    label: 'VS Code',
    config: { language: 'json', filename: '.vscode/mcp.json', code: json({ servers: { mailvoidr: { type: 'http', url: MCP_URL, headers: AUTH } } }) },
  },
];
