import { api } from '@/lib/api';

/** 'both' = real sending allowed on top of sandbox and workspace tools. 'live' is from older connections. */
export type McpEnvironment = 'test' | 'live' | 'both';

export interface McpOAuthRequest {
  client_name: string;
  /** https logo the app registered with, if any. */
  client_logo: string | null;
  redirect_host: string;
  workspace: { id: string; name: string } | null;
  /** Whether "Allow sending real email" can be offered. */
  can_send_live: boolean;
}

export interface McpConnection {
  id: string;
  client_name: string;
  environment: McpEnvironment;
  workspace: string | null;
  connected_at: string | null;
  last_used_at: string | null;
}

export async function fetchMcpOAuthRequest(requestId: string): Promise<McpOAuthRequest> {
  const { data } = await api.get<McpOAuthRequest>(`/mcp/oauth-requests/${encodeURIComponent(requestId)}`);
  return data;
}

export async function approveMcpOAuthRequest(requestId: string, allowLiveSend: boolean): Promise<string> {
  const { data } = await api.post<{ redirect_url: string }>(
    `/mcp/oauth-requests/${encodeURIComponent(requestId)}/approve`,
    { allow_live_send: allowLiveSend },
  );
  return data.redirect_url;
}

export async function denyMcpOAuthRequest(requestId: string): Promise<string> {
  const { data } = await api.post<{ redirect_url: string }>(
    `/mcp/oauth-requests/${encodeURIComponent(requestId)}/deny`,
  );
  return data.redirect_url;
}

export async function fetchMcpConnections(): Promise<McpConnection[]> {
  const { data } = await api.get<{ data: McpConnection[] }>('/mcp/connections');
  return data.data;
}

export async function disconnectMcpConnection(id: string): Promise<void> {
  await api.delete(`/mcp/connections/${encodeURIComponent(id)}`);
}
