import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AuthLayout } from '@/components/layouts/AuthLayout';
import { authSecondaryButtonClass } from '@/components/auth/AuthField';
import { SubmitButton } from '@/components/SubmitButton';
import { getApiErrorMessage } from '@/lib/api';
import {
  approveMcpOAuthRequest,
  denyMcpOAuthRequest,
  fetchMcpOAuthRequest,
  type McpEnvironment,
} from '@/lib/api/mcp';
import { toastError } from '@/lib/toast';

const ENVIRONMENT_COPY: Record<McpEnvironment, { title: string; body: string }> = {
  test: {
    title: 'Sandbox',
    body: 'Send test emails to your sandbox and read them back. Nothing reaches real inboxes.',
  },
  live: {
    title: 'Live sending',
    body: 'Send real email to real people from your verified domains. Uses send credits.',
  },
  both: {
    title: 'Sandbox + Live',
    body: 'Both of the above. The app can test in your sandbox and send real email. Uses send credits for real sends.',
  },
};

/**
 * OAuth consent for MCP clients (Claude.ai, ChatGPT, …). The server's
 * /oauth/authorize validates the request and sends the user here.
 */
export default function Connect() {
  const [params] = useSearchParams();
  const requestId = params.get('request') ?? '';
  const [environment, setEnvironment] = useState<McpEnvironment>('test');
  const [busy, setBusy] = useState<'approve' | 'deny' | null>(null);

  const query = useQuery({
    queryKey: ['mcp-oauth-request', requestId],
    queryFn: () => fetchMcpOAuthRequest(requestId),
    enabled: requestId !== '',
    retry: false,
    staleTime: Infinity,
  });

  const finish = async (action: 'approve' | 'deny') => {
    setBusy(action);
    try {
      const redirectUrl =
        action === 'approve'
          ? await approveMcpOAuthRequest(requestId, environment)
          : await denyMcpOAuthRequest(requestId);
      window.location.assign(redirectUrl);
    } catch (error) {
      toastError(error, 'Could not complete the connection');
      setBusy(null);
    }
  };

  if (!requestId || query.isError) {
    return (
      <AuthLayout>
        <h1 className="text-2xl tracking-tight font-medium">Connection expired</h1>
        <p className="mt-3 text-[14px] text-white/55">
          {query.isError
            ? getApiErrorMessage(query.error, 'This connection request is no longer valid.')
            : 'This link is missing its connection request.'}{' '}
          Start the connection again from your AI app.
        </p>
        <Link to="/dashboard" className={`${authSecondaryButtonClass} mt-8`}>
          Go to dashboard
        </Link>
      </AuthLayout>
    );
  }

  if (query.isLoading || !query.data) {
    return (
      <AuthLayout>
        <p className="text-[14px] text-white/55">Loading connection request…</p>
      </AuthLayout>
    );
  }

  const request = query.data;

  return (
    <AuthLayout>
      <p className="text-[13px] text-white/45">Connect an AI app</p>
      <h1 className="mt-2 text-2xl tracking-tight font-medium">
        {request.client_name} wants to use your MailVoidr account
      </h1>
      <p className="mt-3 text-[14px] text-white/55">
        After you allow it, you'll go back to <span className="text-white/85">{request.redirect_host}</span>. Only
        continue if you started this from that app.
      </p>

      {request.workspace && (
        <p className="mt-6 text-[13px] text-white/55">
          Workspace: <span className="text-white/85">{request.workspace.name}</span>
        </p>
      )}

      <fieldset className="mt-4 space-y-2" disabled={busy !== null}>
        <legend className="mb-2 text-[13px] font-medium text-white/70">Access</legend>
        {request.environments.map((env) => (
          <label
            key={env}
            className={`flex cursor-pointer gap-3 rounded-md border px-3 py-3 transition-colors ${
              environment === env ? 'border-primary/60 bg-[#161616]' : 'border-[#2b2b2b] hover:border-[#3a3a3a]'
            }`}
          >
            <input
              type="radio"
              name="environment"
              value={env}
              checked={environment === env}
              onChange={() => setEnvironment(env)}
              className="mt-1 accent-[hsl(var(--primary))]"
            />
            <span>
              <span className="block text-[14px] text-white">{ENVIRONMENT_COPY[env].title}</span>
              <span className="block text-[13px] text-white/50">{ENVIRONMENT_COPY[env].body}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <p className="mt-4 text-[12px] text-white/40">
        Emails the app reads are shared with its AI provider. Disconnect anytime under API keys.
      </p>

      <div className="mt-8 grid gap-3">
        <SubmitButton
          type="button"
          onClick={() => finish('approve')}
          loading={busy === 'approve'}
          loadingText="Connecting…"
          disabled={busy !== null}
        >
          Allow
        </SubmitButton>
        <button
          type="button"
          onClick={() => finish('deny')}
          disabled={busy !== null}
          className={authSecondaryButtonClass}
        >
          {busy === 'deny' ? 'Cancelling…' : 'Deny'}
        </button>
      </div>
    </AuthLayout>
  );
}
