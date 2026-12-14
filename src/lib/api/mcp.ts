import { api } from '@/lib/api';

/** 'both' = one connection with sandbox and live tools. */
export type McpEnvironment = 'test' | 'live' | 'both';

export interface McpOAuthRequest {
  client_name: string;
  redirect_host: string;
  workspace: { id: string; name: string } | null;
  environments: McpEnvironment[];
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

export async function approveMcpOAuthRequest(requestId: string, environment: McpEnvironment): Promise<string> {
  const { data } = await api.post<{ redirect_url: string }>(
    `/mcp/oauth-requests/${encodeURIComponent(requestId)}/approve`,
    { environment },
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
