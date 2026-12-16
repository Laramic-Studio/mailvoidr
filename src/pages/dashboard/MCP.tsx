import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Lock } from 'lucide-react';
import { ChatGPT, ClaudeAI } from 'developer-icons';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { AgentConnectPanel, CopyButton } from '@/components/dashboard/AgentConnectPanel';
import { ConnectedApps, useMcpConnections } from '@/components/dashboard/ConnectedApps';
import { HalftoneScene } from '@/components/connect/HalftoneScene';
import { MCP_URL } from '@/lib/mcp';

const CAN_DO = [
  'Send test emails to your sandbox and read them back, with spam score and HTML checks',
  'Read your send logs, analytics, domains and webhooks',
  'Write templates and draft newsletter campaigns',
];

const GUARDS = ["It can't delete anything", 'Campaigns stay drafts for you to send', 'Real email only if you allow it, after a preview'];

const PROMPTS = [
  'Send a test welcome email to my sandbox and check its spam score.',
  'Did the password reset to ada@example.com get delivered?',
  'Which of my domains still need DNS records?',
  'Draft a campaign for my beta list announcing the new dashboard.',
];

/** Claude and ChatGPT joined to MailVoidr by a dotted line, like the consent screen. */
function ConnectionMark() {
  return (
    <div className="flex items-center gap-3" aria-hidden>
      <div className="flex -space-x-2">
        <span className="grid h-11 w-11 place-items-center rounded-xl border border-border bg-background">
          <ClaudeAI size={22} />
        </span>
        <span className="grid h-11 w-11 place-items-center rounded-xl border border-border bg-background">
          <ChatGPT size={22} />
        </span>
      </div>
      <span className="relative h-px w-20">
        <span className="absolute inset-0 [background-image:radial-gradient(circle,hsl(var(--muted-foreground))_1px,transparent_1.5px)] [background-size:7px_7px] [background-position:center]" />
        <span className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary" />
      </span>
      <span className="grid h-11 w-11 place-items-center rounded-xl border border-border bg-background">
        <img src="/logo/favicon-32x32.png" alt="" className="h-6 w-6" />
      </span>
    </div>
  );
}

function Hero() {
  const { data } = useMcpConnections();
  const count = data?.length ?? 0;

  return (
    <section className="relative overflow-hidden rounded-xl border border-border bg-card">
      <div className="relative z-[1] flex flex-col gap-6 p-6 md:p-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-xl">
          <ConnectionMark />
          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">MCP server</p>
          <h1 className="mt-2 text-[28px] font-medium leading-tight tracking-tight">Your AI assistant, connected to your email</h1>
          <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
            Claude, ChatGPT, Cursor or any MCP client can test, check and draft email in this workspace, in plain words.
          </p>
        </div>

        <div className="w-full max-w-md space-y-3">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-background py-1 pl-3 pr-1">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            <code className="min-w-0 flex-1 truncate font-mono text-[12.5px]">{MCP_URL}</code>
            <CopyButton text={MCP_URL} label="Copy URL" />
          </div>
          <div className="flex items-center justify-between text-[12.5px] text-muted-foreground">
            <span>
              {count === 0 ? 'No apps connected yet' : `${count} app${count === 1 ? '' : 's'} connected`}
            </span>
            <Link to="/docs/ai-agents" className="inline-flex items-center gap-1 text-foreground hover:text-primary">
              Read the docs <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
      {/* The consent screen's dotted hills, dark theme only (the dots are white). */}
      <HalftoneScene hillsOnly fadeClass="from-card" className="pointer-events-none -mt-10 hidden h-[110px] dark:block" />
    </section>
  );
}

function CanDo() {
  return (
    <section className="rounded-xl border border-border bg-card">
      <h2 className="border-b border-border px-5 py-4 text-[15px] font-medium">What it can do</h2>
      <ul className="space-y-3 px-5 pt-5">
        {CAN_DO.map((item) => (
          <li key={item} className="flex gap-2.5 text-[13px] text-foreground/85">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={2.2} />
            {item}
          </li>
        ))}
      </ul>
      <ul className="mt-4 space-y-2 border-t border-border px-5 py-4">
        {GUARDS.map((item) => (
          <li key={item} className="flex items-center gap-2.5 text-[12.5px] text-muted-foreground">
            <Lock className="h-3.5 w-3.5 shrink-0" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

function TryAsking() {
  return (
    <section className="rounded-xl border border-border bg-card">
      <h2 className="border-b border-border px-5 py-4 text-[15px] font-medium">Try asking</h2>
      <ul className="divide-y divide-border">
        {PROMPTS.map((prompt) => (
          <li key={prompt} className="flex items-center gap-3 px-5 py-3">
            <p className="min-w-0 flex-1 text-[13px] text-foreground/85">“{prompt}”</p>
            <CopyButton text={prompt} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Everything MCP in one place: how to connect an AI app, what it can do, and the apps already connected. */
export default function MCP() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <Hero />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="space-y-6">
            <AgentConnectPanel />
            <ConnectedApps />
          </div>
          <div className="space-y-6">
            <CanDo />
            <TryAsking />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
