import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Ban, Check, RotateCcw, RefreshCw, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { prefersReducedMotion } from "./useSmoothScroll";

/* ------------------------------------------------------------------ data */

type Tone = "ok" | "amber" | "red";
type Mark = "ok" | "fail" | "retry";
type Line = { at: number; t: string; ev: string; d: string; hook?: string; tone?: Tone };
type Case = {
  id: string;
  title: string;
  outcome: string;
  tone: Tone;
  icon: LucideIcon;
  /** The reply code this case turns on, shown large on its card. */
  code: string;
  /** Quieter pulse for this case. */
  soft?: boolean;
  /** What your app is told, shown under the card's title. */
  hears: string[];
  /** The case as a tiny pulse trace (viewBox 0 0 80 24, baseline at 12). */
  trace: string;
  summary: string;
  stations: { label: string; mark?: Mark }[];
  lines: Line[];
};

/** Each case matches the product: send API, send job retries, SMTP bounce handler, webhook replay. */
const CASES: Case[] = [
  {
    id: "suppressed",
    title: "An address bounced before",
    outcome: "Stopped before sending",
    tone: "red",
    icon: Ban,
    code: "422",
    hears: ["HTTP 422"],
    trace: "M0,12 L20,12 L23,5 L26,19 L29,12 L40,12 L43,21 L80,21",
    summary:
      "Every recipient is checked against your suppression list first. If one is on it, the whole request stops with a 422 that names the address, so nothing is queued and nobody gets half a send.",
    stations: [{ label: "Request" }, { label: "Checked", mark: "fail" }, { label: "Queued" }, { label: "Sent" }],
    lines: [
      { at: 0, t: "+0 ms", ev: "request", d: "POST /v1/mail/send · 4 recipients" },
      { at: 1, t: "+4 ms", ev: "checked", d: "old@bounced.example is suppressed", tone: "red" },
      { at: 1, t: "+4 ms", ev: "rejected", d: "422 · nothing queued, nothing sent", tone: "red" },
    ],
  },
  {
    id: "busy",
    title: "The receiving server is busy",
    outcome: "Delivered on retry",
    tone: "amber",
    icon: RefreshCw,
    code: "451",
    hears: ["email.deferred", "email.delivered"],
    trace: "M0,12 L14,12 L17,6 L20,16 L23,12 L34,12 L38,17 L46,17 L50,12 L57,12 L60,3 L63,20 L66,12 L80,12",
    summary:
      "MailVoidr keeps the email and tries again a minute later, then waits longer between each try, for about 16 hours. Your webhook hears about every step.",
    stations: [{ label: "Queued" }, { label: "Sent" }, { label: "Deferred", mark: "retry" }, { label: "Delivered", mark: "ok" }],
    lines: [
      { at: 0, t: "+0 ms", ev: "queued", d: "202 Accepted", hook: "email.queued" },
      { at: 1, t: "+0.4 s", ev: "sent", d: "Handed to mx.example.com" },
      { at: 2, t: "+1.2 s", ev: "deferred", d: "451 4.7.1 Try again later", hook: "email.deferred", tone: "amber" },
      { at: 2, t: "+1 min", ev: "retried", d: "Second attempt", tone: "amber" },
      { at: 3, t: "+1 min", ev: "delivered", d: "250 2.0.0 OK", hook: "email.delivered", tone: "ok" },
    ],
  },
  {
    id: "unknown",
    title: "The mailbox doesn’t exist",
    outcome: "Remembered for next time",
    tone: "red",
    icon: X,
    code: "550",
    hears: ["email.bounced"],
    trace: "M0,12 L16,12 L19,5 L22,17 L25,12 L36,12 L39,22 L42,12 L80,12",
    summary:
      "The bounce is logged in the receiving server’s own words and the address goes on your suppression list, so your next send to it stops before it can hurt your sending reputation.",
    stations: [{ label: "Queued" }, { label: "Sent" }, { label: "Bounced", mark: "fail" }, { label: "Suppressed", mark: "ok" }],
    lines: [
      { at: 0, t: "+0 ms", ev: "queued", d: "202 Accepted", hook: "email.queued" },
      { at: 1, t: "+0.4 s", ev: "sent", d: "Handed to mx.exmaple.com" },
      { at: 2, t: "+1.1 s", ev: "bounced", d: "550 5.1.1 User unknown", hook: "email.bounced", tone: "red" },
      { at: 3, t: "+1.1 s", ev: "suppressed", d: "typo@exmaple.com added to your list", tone: "ok" },
      { at: 3, t: "next send", ev: "rejected", d: "422 before it leaves", tone: "ok" },
    ],
  },
  {
    id: "webhook",
    title: "Your webhook endpoint is down",
    outcome: "Replay it when you’re back",
    tone: "amber",
    icon: RotateCcw,
    code: "503",
    soft: true,
    hears: ["email.delivered", "replayed"],
    trace: "M0,12 L10,12 L13,6 L16,17 L19,12 L28,12 M52,12 L58,12 L61,5 L64,18 L67,12 L80,12",
    summary:
      "Every webhook delivery is logged with the status code your server sent back. Fix your endpoint, then replay the event from the dashboard. Nothing is lost.",
    stations: [{ label: "Delivered" }, { label: "Webhook", mark: "fail" }, { label: "Logged" }, { label: "Replayed", mark: "ok" }],
    lines: [
      { at: 0, t: "+1.2 s", ev: "delivered", d: "250 2.0.0 OK", hook: "email.delivered" },
      { at: 1, t: "+1.3 s", ev: "webhook", d: "POST your-app.com/hooks → 503", tone: "red" },
      { at: 2, t: "+1.3 s", ev: "logged", d: "Status 503 kept on the delivery" },
      { at: 3, t: "later", ev: "replayed", d: "From the dashboard → 200", hook: "email.delivered", tone: "ok" },
    ],
  },
];

const STEP_MS = 850;
const HOLD_MS = 4200;
const toneColor: Record<Tone, string> = { ok: "hsl(var(--primary))", amber: "#fcd34d", red: "#ff6b6b" };
const toneText: Record<Tone, string> = { ok: "text-primary", amber: "text-amber-200", red: "text-[#ff8a8a]" };

/* --------------------------------------------------------------- section */

export function FailureCases() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(0); // log lines visible
  const [inView, setInView] = useState(false);
  const [auto, setAuto] = useState(true);
  const [run, setRun] = useState(0);
  const c = CASES[active];

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Play the active case line by line; then, unless the reader took over, move to the next one.
  useEffect(() => {
    if (prefersReducedMotion()) {
      setShown(c.lines.length);
      return;
    }
    if (!inView) return;
    setShown(0);
    const timers = c.lines.map((_, i) => window.setTimeout(() => setShown(i + 1), 350 + i * STEP_MS));
    if (auto) {
      timers.push(window.setTimeout(() => setActive((a) => (a + 1) % CASES.length), 350 + c.lines.length * STEP_MS + HOLD_MS));
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [active, inView, auto, run, c.lines]);

  const visible = c.lines.slice(0, shown);
  const latest = visible[visible.length - 1];
  const reachedAt = latest?.at ?? -1;
  const lineTone: Tone = latest?.tone ?? "ok";
  const pos = reachedAt < 0 ? 0 : reachedAt / (c.stations.length - 1);
  const done = shown >= c.lines.length;

  const pick = (i: number) => {
    setAuto(false);
    if (i === active) setRun((r) => r + 1);
    else setActive(i);
  };

  return (
    <section ref={section} data-testid="landing-failures" className="relative w-full py-24 text-white md:py-32">
      <div className="mx-auto w-full max-w-[1400px] px-5 md:px-10">
        <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="font-code text-[12px] uppercase tracking-[0.14em] text-primary">When something goes wrong</p>
            <h2 className="mt-4 max-w-[18ch] font-sora text-[clamp(2.1rem,3.8vw,3.4rem)] font-medium leading-[1.04] tracking-[-0.045em]">
              Email fails in boring ways. We handle all of them.
            </h2>
          </div>
          <p className="max-w-[26rem] text-[15px] leading-relaxed text-white/50">
            Pick a case to watch what MailVoidr does, step by step, and what your app hears about it.
          </p>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          {/* the cases */}
          <div role="tablist" aria-label="Failure cases" className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {CASES.map((k, i) => {
              const on = i === active;
              const Icon = k.icon;
              return (
                <button
                  key={k.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls="failure-panel"
                  onClick={() => pick(i)}
                  className={cn(
                    "group relative flex items-center gap-3.5 overflow-hidden rounded-lg border bg-[#161616] px-4 py-3.5 text-left transition-[border-color,background-color] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                    on ? "bg-[#1a1a1a]" : "border-[#2b2b2b] hover:border-white/20",
                  )}
                  style={on ? { borderColor: `color-mix(in srgb, ${toneColor[k.tone]} 45%, transparent)` } : undefined}
                >
                  {/* the case's icon, large and faint at the left edge, partly off the card, like the reply code */}
                  <Icon
                    aria-hidden
                    strokeWidth={1.25}
                    className={cn(
                      "pointer-events-none absolute -left-5 top-1/2 h-[84px] w-[84px] -translate-y-1/2 transition-[color,transform] duration-500",
                      on ? "translate-x-1" : "text-white/[0.04] group-hover:text-white/[0.07]",
                    )}
                    style={on ? { color: `color-mix(in srgb, ${toneColor[k.tone]} 16%, transparent)` } : undefined}
                  />
                  {/* the server's reply, large and faint: what this case is really about */}
                  <span
                    aria-hidden
                    className={cn(
                      "pointer-events-none absolute -bottom-3 right-3 select-none font-code text-[58px] font-medium leading-none tracking-[-0.06em] transition-[color,transform] duration-500",
                      on ? "translate-y-0" : "translate-y-1 text-white/[0.04] group-hover:text-white/[0.07]",
                    )}
                    style={on ? { color: `color-mix(in srgb, ${toneColor[k.tone]} 16%, transparent)` } : undefined}
                  >
                    {k.code}
                  </span>
                  <span className="relative min-w-0 pl-9 pr-14">
                    <span className={cn("block text-[15px] font-medium transition-colors", on ? "text-white" : "text-white/70")}>{k.title}</span>
                    <span className={cn("mt-0.5 block font-code text-[10.5px] uppercase tracking-[0.06em] transition-colors", on ? toneText[k.tone] : "text-white/35")}>
                      {k.outcome}
                    </span>
                    <span className="mt-2 flex flex-wrap items-center gap-1">
                      <span className="font-code text-[9.5px] text-white/30">your app hears</span>
                      {k.hears.map((h) => (
                        <span
                          key={h}
                          className={cn(
                            "rounded border px-1.5 py-px font-code text-[9.5px] transition-colors duration-300",
                            on ? "border-white/15 text-white/70" : "border-white/[0.08] text-white/35",
                          )}
                        >
                          {h}
                        </span>
                      ))}
                    </span>
                  </span>
                  {/* the case as a tiny pulse trace, drawn when the card is picked */}
                  {on ? (
                    <svg aria-hidden viewBox="0 0 80 24" className="absolute right-3 top-3 h-5 w-[68px] overflow-visible">
                      {k.soft ? <line x1="28" y1="12" x2="52" y2="12" stroke="currentColor" strokeDasharray="1.5 3" className="text-white/20" /> : null}
                      <path
                        key={`${k.id}-${run}`}
                        d={k.trace}
                        pathLength={1}
                        fill="none"
                        stroke={toneColor[k.tone]}
                        strokeWidth={1.4}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="spark-draw"
                      />
                    </svg>
                  ) : null}
                  {/* progress of this case while it plays */}
                  {on ? (
                    <span
                      aria-hidden
                      className="absolute bottom-0 left-0 h-px transition-[width] duration-700 ease-out"
                      style={{ width: `${(shown / k.lines.length) * 100}%`, background: toneColor[k.tone] }}
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          {/* the playback */}
          <div id="failure-panel" role="tabpanel" className="flex flex-col overflow-hidden rounded-lg border border-[#2b2b2b] bg-[#161616]">
            <div className="flex items-center justify-between gap-3 border-b border-[#262626] bg-[#1a1a1a] px-4 py-2.5">
              <span className="truncate font-code text-[10px] uppercase tracking-[0.08em] text-white/85">{c.title}</span>
              <button
                type="button"
                onClick={() => pick(active)}
                disabled={!done}
                className="inline-flex items-center gap-1.5 rounded px-1.5 py-1 font-code text-[10px] uppercase tracking-[0.08em] text-white/45 transition-colors hover:text-white disabled:opacity-0"
              >
                <RotateCcw className="h-3 w-3" /> Replay
              </button>
            </div>

            {/* track with the same beating pulse as the rest of the page */}
            <div className="relative px-6 pb-2 pt-9 sm:px-10">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_75%)]"
              />
              <div className="relative">
                <div
                  aria-hidden
                  className={cn("journey-track journey-h pointer-events-none absolute inset-x-0 top-[4px] h-px", c.soft && "journey-soft")}
                  style={{ "--p": pos, "--pulse": toneColor[lineTone] } as CSSProperties}
                >
                  <span className="absolute inset-0 bg-white/[0.12]" />
                  <span className="journey-fill" />
                  {reachedAt >= 0 ? <span className="journey-head" /> : null}
                </div>
                <ol className="relative flex justify-between">
                  {c.stations.map((s, i) => {
                    const reached = i <= reachedAt;
                    const tone: Tone | null = reached ? (s.mark === "fail" ? "red" : s.mark === "retry" ? "amber" : s.mark === "ok" ? "ok" : null) : null;
                    return (
                      <li key={`${c.id}-${s.label}`} className="relative flex w-0 flex-col items-center">
                        <span
                          className={cn(
                            "relative z-20 grid h-[9px] w-[9px] place-items-center rounded-full border transition-colors duration-500",
                            reached ? "border-transparent" : "border-white/25 bg-[#161616]",
                          )}
                          style={reached ? { background: tone ? toneColor[tone] : toneColor.ok } : undefined}
                        />
                        <span
                          className={cn(
                            "mt-3 flex items-center gap-1 whitespace-nowrap font-code text-[10px] uppercase tracking-[0.06em] transition-colors duration-500",
                            tone ? toneText[tone] : reached ? "text-white/80" : "text-white/30",
                          )}
                        >
                          {reached && s.mark === "fail" ? <X className="h-3 w-3" /> : null}
                          {reached && s.mark === "retry" ? <RefreshCw className="h-3 w-3" /> : null}
                          {reached && s.mark === "ok" ? <Check className="h-3 w-3" /> : null}
                          {s.label}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>

            <ol aria-live="polite" className="mt-4 min-h-[176px] border-t border-[#262626] px-2 py-3">
              {visible.map((l, i) => (
                <li
                  key={`${c.id}-${i}-${run}`}
                  className={cn(
                    "jr-in grid grid-cols-[64px_82px_minmax(0,1fr)_auto] items-center gap-2 rounded px-2 py-[6px] font-code text-[11px]",
                    i === visible.length - 1 && "bg-white/[0.04]",
                  )}
                >
                  <span className="text-white/35">{l.t}</span>
                  <span className={cn("uppercase tracking-[0.06em]", l.tone ? toneText[l.tone] : "text-white/85")}>{l.ev}</span>
                  <span className="truncate text-white/55">{l.d}</span>
                  {l.hook ? <span className="hidden rounded border border-white/10 px-1.5 py-px text-[9.5px] text-white/45 sm:inline">{l.hook}</span> : <span />}
                </li>
              ))}
            </ol>

            <p
              key={`${c.id}-${run}`}
              className={cn("mt-auto border-t border-[#262626] px-4 py-3.5 text-[14px] leading-relaxed text-white/60 transition-opacity duration-500", done ? "opacity-100" : "opacity-0")}
            >
              {c.summary}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
