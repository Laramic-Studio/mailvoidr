import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Copy, Lock } from "lucide-react";
import { ChatGPT, ClaudeAI } from "developer-icons";
import { cn } from "@/lib/utils";
import { MCP_URL } from "@/lib/mcp";
import { Reveal, RevealText, SectionLabel } from "./RevealText";
import { useInView } from "./useInView";
import { prefersReducedMotion } from "./useSmoothScroll";

type Turn = { ask: string; tools: string[]; answer: string };

/** An example conversation. Tool names are the real MailVoidr MCP tools. */
const TURNS: Turn[] = [
  {
    ask: "Why didn't Ada get her password reset?",
    tools: ["list_email_sends", "get_email_send"],
    answer: "It bounced at 09:41: her mailbox was full. Nothing is wrong on your side, so ask her to clear space and send it again.",
  },
  {
    ask: "Test the new welcome template before we ship it.",
    tools: ["send_sandbox_email", "get_sandbox_message"],
    answer: "Caught in your sandbox, nobody received it. Spam score 1.4 out of 10, and the HTML works in 96% of mail clients.",
  },
  {
    ask: "Draft the December update for the beta list.",
    tools: ["list_audiences", "create_campaign"],
    answer: "Saved as a draft for 312 subscribers. Review it in your dashboard and send it when you're ready.",
  },
];

const GUARDS = ["It can't delete anything", "Campaigns stay drafts", "Real sends wait for your OK"];

const CLIENTS = [
  { name: "Claude", icon: <ClaudeAI size={16} /> },
  { name: "ChatGPT", icon: <ChatGPT size={16} /> },
  { name: "Claude Code", icon: null },
  { name: "Cursor", icon: null },
];

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Plays the conversation once the card is on screen: question, tool calls, then the answer typed out. */
function useConversation(start: boolean) {
  const [shown, setShown] = useState<{ turn: number; tools: number; chars: number }>({ turn: -1, tools: 0, chars: 0 });

  useEffect(() => {
    if (!start) return;
    if (prefersReducedMotion()) {
      setShown({ turn: TURNS.length - 1, tools: 99, chars: 9999 });
      return;
    }
    let cancelled = false;
    (async () => {
      for (let t = 0; t < TURNS.length; t++) {
        if (cancelled) return;
        setShown({ turn: t, tools: 0, chars: 0 });
        await wait(700);
        for (let k = 1; k <= TURNS[t].tools.length; k++) {
          if (cancelled) return;
          setShown({ turn: t, tools: k, chars: 0 });
          await wait(550);
        }
        const text = TURNS[t].answer;
        for (let c = 2; c <= text.length + 1; c += 2) {
          if (cancelled) return;
          setShown({ turn: t, tools: 99, chars: c });
          await wait(16);
        }
        await wait(1100);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [start]);

  return shown;
}

function Chat() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { threshold: 0.35 });
  const shown = useConversation(inView);

  return (
    <div ref={ref} className="relative overflow-hidden rounded-xl border border-[#262626] bg-[#0e0e0e] shadow-[0_40px_90px_-40px_rgba(0,0,0,0.95)]">
      <div className="flex items-center justify-between border-b border-[#222] bg-[#131313] px-4 py-2.5">
        <div className="flex items-center gap-2 text-[12px] text-white/60">
          <ClaudeAI size={14} />
          <span>Your AI assistant</span>
        </div>
        <span className="inline-flex items-center gap-1.5 font-code text-[9.5px] uppercase tracking-[0.1em] text-primary">
          <span className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_0_3px_hsl(var(--primary)/0.18)]" />
          mailvoidr connected
        </span>
      </div>

      <div className="min-h-[392px] space-y-5 px-4 py-5 sm:px-5">
        {TURNS.map((turn, t) => {
          if (t > shown.turn) return null;
          const live = t === shown.turn;
          const tools = live ? shown.tools : 99;
          const chars = live ? shown.chars : 9999;
          const typing = live && tools >= turn.tools.length && chars <= turn.answer.length;
          return (
            <div key={t} className="agent-turn space-y-2">
              <p className="ml-auto w-fit max-w-[86%] rounded-lg border border-white/[0.1] bg-white/[0.05] px-3 py-1.5 text-[13px] leading-snug text-white/90">
                {turn.ask}
              </p>
              <div className="space-y-1">
                {turn.tools.slice(0, tools).map((name) => (
                  <p key={name} className="agent-tool flex items-center gap-1.5 font-code text-[10.5px] text-white/45">
                    <span className="text-primary">→</span> mailvoidr · {name}
                    <Check className="h-3 w-3 text-primary/80" strokeWidth={2.4} />
                  </p>
                ))}
              </div>
              {chars > 0 ? (
                <p className="max-w-[92%] text-[13.5px] leading-relaxed text-white/80">
                  {turn.answer.slice(0, chars)}
                  {typing ? <span className="ml-0.5 inline-block h-3.5 w-[6px] translate-y-0.5 animate-pulse bg-primary/80" /> : null}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-2 border-t border-[#222] px-4 py-3">
        <span className="h-7 flex-1 rounded-md bg-white/[0.03] px-2.5 font-code text-[10.5px] uppercase leading-7 tracking-[0.08em] text-white/25">
          Ask about your email
        </span>
      </div>
    </div>
  );
}

function ConnectLine() {
  const cmd = `claude mcp add --transport http mailvoidr ${MCP_URL}`;
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  };
  return (
    <div className="flex items-center gap-2 rounded-lg border border-[#262626] bg-[#0e0e0e] py-1.5 pl-3 pr-1.5">
      <span className="select-none font-code text-[12px] text-primary">$</span>
      <code className="min-w-0 flex-1 truncate font-code text-[12px] text-white/75">{cmd}</code>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Copied" : "Copy command"}
        className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-white/50 transition-colors hover:bg-white/[0.06] hover:text-white"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
      </button>
    </div>
  );
}

export function AgentShowcase() {
  return (
    <section data-testid="landing-agents" className="relative overflow-x-clip py-20 text-white md:py-28">
      <style>{`
        .agent-turn, .agent-tool { animation: agent-in .45s cubic-bezier(.2,.7,.2,1) both; }
        @keyframes agent-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: reduce) { .agent-turn, .agent-tool { animation: none; } }
      `}</style>
      <div className="relative mx-auto grid max-w-[1400px] items-center gap-14 px-5 md:px-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
        <div>
          <SectionLabel>MCP · For AI assistants</SectionLabel>
          <RevealText
            className="mt-4 font-sora text-[clamp(2.1rem,3.8vw,3.4rem)] font-medium leading-[1.04] tracking-[-0.045em]"
            text="Just ask how your email went."
          />
          <Reveal delay={0.15}>
            <p className="mt-5 max-w-md text-[16px] leading-relaxed text-white/55">
              Connect Claude, ChatGPT or Cursor to your workspace. It can read your logs, test in the sandbox, check domains and draft
              campaigns, in plain words.
            </p>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="mt-7 flex flex-wrap gap-2">
              {CLIENTS.map((c) => (
                <span
                  key={c.name}
                  className="inline-flex h-8 items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.03] px-3 text-[12.5px] text-white/75"
                >
                  {c.icon}
                  {c.name}
                </span>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.25}>
            <div className="mt-7 max-w-md">
              <ConnectLine />
              <ul className="mt-5 space-y-2">
                {GUARDS.map((g) => (
                  <li key={g} className="flex items-center gap-2.5 text-[13.5px] text-white/60">
                    <Lock className="h-3.5 w-3.5 text-primary" strokeWidth={2.2} />
                    {g}
                  </li>
                ))}
              </ul>
              <Link
                to="/docs/ai-agents"
                className="group mt-7 inline-flex items-center gap-1.5 text-[14px] text-white transition-colors hover:text-primary"
              >
                Connect your assistant
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="relative">
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute -inset-10 bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:22px_22px]",
              "[mask-image:radial-gradient(ellipse_at_center,#000_25%,transparent_70%)]",
            )}
          />
          <div className="relative">
            <Chat />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
