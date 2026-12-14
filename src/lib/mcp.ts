import { API_URL } from '@/lib/api';

/** Mirrors MAILVOIDR_MCP_ENABLED on the server. Off unless VITE_MCP_ENABLED=true. */
export const MCP_ENABLED = import.meta.env.VITE_MCP_ENABLED === 'true';

/** Mirrors MAILVOIDR_MCP_OAUTH_ENABLED: "Connect with MailVoidr" for Claude.ai / ChatGPT. */
export const MCP_OAUTH_ENABLED = MCP_ENABLED && import.meta.env.VITE_MCP_OAUTH_ENABLED === 'true';

/** MCP lives at the API host root: https://api.example.com/api/v1 → https://api.example.com/mcp */
export function mcpUrlFromApiUrl(apiUrl: string): string {
  return `${apiUrl.replace(/\/api\/v\d+\/?$/, '').replace(/\/$/, '')}/mcp`;
}

export const MCP_URL = mcpUrlFromApiUrl(API_URL);
