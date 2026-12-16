import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Check } from 'lucide-react';
import { ChatGPT, ClaudeAI, GitHubCopilot } from 'developer-icons';
import { ConnectLayout } from '@/components/layouts/ConnectLayout';
import { authSecondaryButtonClass } from '@/components/auth/AuthField';
import { SubmitButton } from '@/components/SubmitButton';
import { Switch } from '@/components/ui/switch';
import { getApiErrorMessage } from '@/lib/api';
import {
  approveMcpOAuthRequest,
  denyMcpOAuthRequest,
  fetchMcpOAuthRequest,
  type McpOAuthRequest,
} from '@/lib/api/mcp';
import { toastError, toastSuccess } from '@/lib/toast';

/** Dev only: /connect?request=preview shows the page with sample data, no server call. */
const PREVIEW_ID = 'preview';
const PREVIEW_REQUEST: McpOAuthRequest = {
  client_name: 'Claude',
  client_logo: null,
  redirect_host: 'claude.ai',
  workspace: { id: 'preview', name: 'Acme Inc.' },
  can_send_live: true,
};

const CAN_DO = [
  'Send test emails to your sandbox and read them back',
  'Read your send logs, analytics, domains and webhooks',
  'Write templates and draft newsletter campaigns',
];

/** Logos we ship for well-known AI apps, matched on the app's name or where it sends you back. */
const KNOWN_AGENTS = [
  { match: /claude|anthropic/i, Icon: ClaudeAI },
  { match: /chatgpt|openai/i, Icon: ChatGPT },
  { match: /copilot/i, Icon: GitHubCopilot },
] as const;

function AgentLogo({ name, host, logo }: { name: string; host: string; logo: string | null }) {
  const [logoFailed, setLogoFailed] = useState(false);
  const known = KNOWN_AGENTS.find((agent) => agent.match.test(name) || agent.match.test(host));

  if (known) return <known.Icon size={26} />;
  if (logo && !logoFailed) {
    return (
      <img
        src={logo}
        alt=""
        referrerPolicy="no-referrer"
        className="h-7 w-7 rounded-md object-contain"
        onError={() => setLogoFailed(true)}
      />
    );
  }
  return <span className="text-[18px] font-medium text-white">{name.trim().charAt(0).toUpperCase() || '?'}</span>;
}

/** The AI app and Mailvoidr, joined by a dotted line. */
function ConnectionMark({ request }: { request: McpOAuthRequest }) {
  return (
    <div className="flex items-center gap-3" aria-hidden>
      <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#2b2b2b] bg-[#0f0f0f]">
        <AgentLogo name={request.client_name} host={request.redirect_host} logo={request.client_logo} />
      </span>
      <span className="relative h-px flex-1 max-w-[96px]">
        <span className="absolute inset-0 [background-image:radial-gradient(circle,rgba(255,255,255,0.45)_1px,transparent_1.5px)] [background-size:7px_7px] [background-position:center]" />
        <span className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary" />
      </span>
      <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#2b2b2b] bg-[#0f0f0f]">
        <img src="/logo/favicon-32x32.png" alt="" className="h-6 w-6" />
      </span>
    </div>
  );
}

/**
 * OAuth consent for MCP clients (Claude.ai, ChatGPT, …). The server's
 * /oauth/authorize validates the request and sends the user here.
 */
export default function Connect() {
  const [params] = useSearchParams();
  const requestId = params.get('request') ?? '';
  const isPreview = import.meta.env.DEV && requestId === PREVIEW_ID;
  const [allowLiveSend, setAllowLiveSend] = useState(false);
  const [busy, setBusy] = useState<'approve' | 'deny' | null>(null);

  const query = useQuery({
    queryKey: ['mcp-oauth-request', requestId],
    queryFn: () => (isPreview ? Promise.resolve(PREVIEW_REQUEST) : fetchMcpOAuthRequest(requestId)),
    enabled: requestId !== '',
    retry: false,
    staleTime: Infinity,
  });

  const finish = async (action: 'approve' | 'deny') => {
    if (isPreview) {
      toastSuccess(action === 'approve' ? 'Preview: this would connect and return to the app.' : 'Preview: this would cancel.');
      return;
    }
    setBusy(action);
    try {
      const redirectUrl =
        action === 'approve'
          ? await approveMcpOAuthRequest(requestId, allowLiveSend && (query.data?.can_send_live ?? false))
          : await denyMcpOAuthRequest(requestId);
      window.location.assign(redirectUrl);
    } catch (error) {
      toastError(error, 'Could not complete the connection');
      setBusy(null);
    }
  };

  if (!requestId || query.isError) {
    return (
      <ConnectLayout>
        <h1 className="text-[28px] font-medium tracking-tight">Connection expired</h1>
        <p className="mt-3 text-[14px] leading-relaxed text-white/55">
          {query.isError
            ? getApiErrorMessage(query.error, 'This connection request is no longer valid.')
            : 'This link is missing its connection request.'}{' '}
          Start the connection again from your AI app.
        </p>
        <Link to="/dashboard" className={`${authSecondaryButtonClass} mt-8`}>
          Go to dashboard
        </Link>
      </ConnectLayout>
    );
  }

  if (query.isLoading || !query.data) {
    return (
      <ConnectLayout>
        <p className="text-center text-[14px] text-white/55">Loading connection request…</p>
      </ConnectLayout>
    );
  }

  const request = query.data;

  return (
    <ConnectLayout>
      <ConnectionMark request={request} />

      <h1 className="mt-8 text-[28px] font-medium leading-tight tracking-tight">
        Connect {request.client_name} to Mailvoidr
      </h1>
      <p className="mt-3 text-[14px] leading-relaxed text-white/55">
        After you allow it, you'll go back to <span className="text-white/85">{request.redirect_host}</span>. Only
        continue if you started this from that app.
      </p>

      <div className="mt-7 rounded-xl border border-[#222] bg-[#0b0b0b]">
        {request.workspace && (
          <div className="flex items-center justify-between border-b border-[#222] px-4 py-3 text-[13px]">
            <span className="text-white/45">Workspace</span>
            <span className="text-white/85">{request.workspace.name}</span>
          </div>
        )}
        <div className="px-4 py-4">
          <p className="font-code text-[11px] uppercase tracking-[0.14em] text-white/35">It will be able to</p>
          <ul className="mt-3 space-y-2.5">
            {CAN_DO.map((item) => (
              <li key={item} className="flex gap-2.5 text-[13.5px] text-white/70">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={2.2} />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[12.5px] text-white/40">
            It can't delete anything, and campaigns stay as drafts for you to send.
          </p>
        </div>
      </div>

      {request.can_send_live && (
        <label
          htmlFor="allow-live-send"
          className={`mt-3 flex cursor-pointer items-start justify-between gap-4 rounded-xl border px-4 py-4 transition-colors ${
            allowLiveSend ? 'border-primary/50 bg-[#0d130f]' : 'border-[#222] bg-[#0b0b0b] hover:border-[#333]'
          }`}
        >
          <span>
            <span className="block text-[14px] text-white">Allow sending real email</span>
            <span className="mt-1 block text-[12.5px] leading-relaxed text-white/45">
              It can email real people from your verified domains. You see each email first, and it sends only when you
              click Send or tell it to. Uses send credits.
            </span>
          </span>
          <Switch
            id="allow-live-send"
            checked={allowLiveSend}
            onCheckedChange={setAllowLiveSend}
            disabled={busy !== null}
            className="mt-0.5"
          />
        </label>
      )}

      <div className="mt-8 grid grid-cols-[1fr_auto] gap-3">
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
          className={`${authSecondaryButtonClass} px-6`}
        >
          {busy === 'deny' ? 'Cancelling…' : 'Deny'}
        </button>
      </div>

      <p className="mt-5 text-center text-[12px] leading-relaxed text-white/35">
        What the app reads is shared with its AI provider. Disconnect anytime under API keys.
      </p>
    </ConnectLayout>
  );
}
