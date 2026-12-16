import { useState } from 'react';
import { ChatGPT, ClaudeAI, GitHubCopilot, VisualStudioCode } from 'developer-icons';

/** Logos we ship for well-known AI apps, matched on the app's name or the host it sends you back to. */
const KNOWN_AGENTS = [
  { match: /claude|anthropic/i, Icon: ClaudeAI },
  { match: /chatgpt|openai/i, Icon: ChatGPT },
  { match: /copilot/i, Icon: GitHubCopilot },
  { match: /vs ?code|visual studio/i, Icon: VisualStudioCode },
] as const;

/** An AI app's logo: ours if we know the app, else the one it sent, else its first letter. */
export function AgentLogo({
  name,
  host = '',
  logo = null,
  size = 26,
}: {
  name: string;
  host?: string;
  logo?: string | null;
  size?: number;
}) {
  const [logoFailed, setLogoFailed] = useState(false);
  const known = KNOWN_AGENTS.find((agent) => agent.match.test(name) || agent.match.test(host));

  if (known) return <known.Icon size={size} />;
  if (logo && !logoFailed) {
    return (
      <img
        src={logo}
        alt=""
        referrerPolicy="no-referrer"
        className="rounded-md object-contain"
        style={{ width: size, height: size }}
        onError={() => setLogoFailed(true)}
      />
    );
  }
  return (
    <span className="font-medium text-foreground" style={{ fontSize: Math.round(size * 0.7) }}>
      {name.trim().charAt(0).toUpperCase() || '?'}
    </span>
  );
}
