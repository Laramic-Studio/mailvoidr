import type { CSSProperties, ReactElement, ReactNode } from "react";
import { Check, Clock3, FlaskConical, GitBranch, Lock, Server, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * One visual per feature chapter. Each animates only while its chapter is
 * active (`on`), via `data-on` + CSS, so off-screen chapters stay still.
 */

function Frame({ title, right, children, className }: { title: string; right?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-[20px] bg-[#0a0a0a] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_50px_100px_-50px_rgba(62,207,142,0.35)]", className)}>
      <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-3">
        <span className="h-2 w-2 rounded-full bg-white/10" />
        <span className="h-2 w-2 rounded-full bg-white/10" />
        <span className="h-2 w-2 rounded-full bg-white/10" />
        <span className="ml-2 font-code text-[11px] text-white/35">{title}</span>
        {right ? <span className="ml-auto font-code text-[10.5px] text-primary">{right}</span> : null}
      </div>
      <div className="relative p-5 md:p-7">{children}</div>
    </div>
  );
}

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/* Send: REST + SMTP converge into one queue */
export function SendVisual({ on }: { on: boolean }) {
  return (
    <Frame title="two paths · one pipeline" right="same queue">
      <div data-on={on || undefined} className="fx relative">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="fx-in rounded-xl bg-white/[0.03] p-4 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]" style={d(0)}>
            <div className="flex items-center gap-2 font-code text-[10.5px] uppercase tracking-[0.14em] text-white/40">
              <span className="rounded bg-primary px-1.5 py-0.5 text-[9.5px] font-semibold text-black">REST</span> HTTPS
            </div>
            <div className="mt-3 font-code text-[12px] leading-[1.8] text-white/75">
              POST /api/v1/mail/send
              <div className="text-white/35">Authorization: Bearer ••••</div>
              <div className="text-primary">← 202 queued</div>
            </div>
          </div>
          <div className="fx-in rounded-xl bg-white/[0.03] p-4 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]" style={d(120)}>
            <div className="flex items-center gap-2 font-code text-[10.5px] uppercase tracking-[0.14em] text-white/40">
              <Server className="h-3 w-3 text-primary" /> SMTP relay
            </div>
            <div className="mt-3 font-code text-[12px] leading-[1.8] text-white/75">
              port <span className="text-primary">2525</span>
              <div className="text-white/35">user live_••••</div>
              <div className="text-primary">← 250 OK</div>
            </div>
          </div>
        </div>

        {/* converging flow lines */}
        <svg viewBox="0 0 400 70" className="block h-[70px] w-full" preserveAspectRatio="none" aria-hidden>
          <path d="M100 0 C100 40 200 30 200 70" className="fx-flow" fill="none" stroke="hsl(var(--primary))" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <path d="M300 0 C300 40 200 30 200 70" className="fx-flow" fill="none" stroke="hsl(var(--primary))" strokeWidth="1.5" vectorEffect="non-scaling-stroke" style={d(300)} />
        </svg>

        <div className="fx-in rounded-xl bg-primary/[0.07] p-4 shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.35)]" style={d(500)}>
          <div className="grid grid-cols-3 gap-3 text-center font-code text-[11px]">
            {["suppression check", "DKIM sign", "logs + webhooks"].map((s, i) => (
              <div key={s} className="fx-pop rounded-lg bg-black/40 px-2 py-2.5 text-white/70" style={d(700 + i * 150)}>
                <Check className="mx-auto mb-1 h-3.5 w-3.5 text-primary" />
                {s}
              </div>
            ))}
          </div>
        </div>

        <div className="fx-in mt-4 flex flex-wrap gap-2 font-code text-[10.5px]" style={d(1200)}>
          {["send", "logs", "domains", "templates"].map((s) => (
            <span key={s} className="rounded-full bg-white/[0.05] px-2.5 py-1 text-white/50">
              <Lock className="mr-1 inline h-2.5 w-2.5 text-primary" /> key scope: {s}
            </span>
          ))}
        </div>
      </div>
    </Frame>
  );
}

/* Test: sandbox capture + expiring virtual inboxes */
const INBOXES = [
  { addr: "signup-qa@…", ttl: "24h", fill: 0.25 },
  { addr: "checkout-e2e@…", ttl: "7d", fill: 0.6 },
  { addr: "partner-demo@…", ttl: "30d", fill: 0.85 },
  { addr: "ops-alerts@…", ttl: "never", fill: 1 },
];

export function TestVisual({ on }: { on: boolean }) {
  return (
    <Frame title="sandbox · port 587" right="capturing">
      <div data-on={on || undefined} className="fx">
        <div className="fx-in flex items-center gap-3 rounded-xl bg-white/[0.03] p-4 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]" style={d(0)}>
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/12 text-primary">
            <FlaskConical className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="text-[13.5px] font-medium text-white">Order confirmation #1042</div>
            <div className="font-code text-[11px] text-white/40">staging → sandbox · not delivered</div>
          </div>
          <div className="ml-auto flex gap-2 font-code text-[10.5px]">
            <span className="fx-pop rounded bg-primary/15 px-2 py-1 text-primary" style={d(400)}>spam 1.2</span>
            <span className="fx-pop rounded bg-primary/15 px-2 py-1 text-primary" style={d(550)}>html 96%</span>
          </div>
        </div>

        <div className="fx-in mt-6 font-code text-[10.5px] uppercase tracking-[0.16em] text-white/35" style={d(500)}>
          Virtual inboxes
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {INBOXES.map((b, i) => (
            <div key={b.addr} className="fx-in flex items-center gap-3 rounded-xl bg-white/[0.03] p-3.5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]" style={d(650 + i * 110)}>
              <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0 -rotate-90">
                <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
                <circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="hsl(var(--primary))"
                  strokeWidth="3"
                  strokeLinecap="round"
                  pathLength={100}
                  className="fx-ring"
                  style={{ ...d(800 + i * 110), ["--fill" as string]: `${100 - b.fill * 100}` } as CSSProperties}
                />
              </svg>
              <div className="min-w-0">
                <div className="truncate font-code text-[11.5px] text-white/80">{b.addr}</div>
                <div className="flex items-center gap-1 font-code text-[10.5px] text-white/40">
                  <Clock3 className="h-2.5 w-2.5" /> TTL {b.ttl}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
}

/* Verify: DNS records resolve one by one */
const RECORDS = [
  { type: "TXT", host: "_mailvoidr-verify", value: "ownership token", label: "Owner" },
  { type: "CNAME", host: "mail._domainkey", value: "DKIM key, managed for you", label: "DKIM" },
  { type: "TXT", host: "@", value: "v=spf1 include:… ~all", label: "SPF" },
];

export function VerifyVisual({ on }: { on: boolean }) {
  return (
    <Frame title="domains · yourdomain.com" right="verified">
      <div data-on={on || undefined} className="fx">
        <div className="overflow-hidden rounded-xl shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]">
          <div className="grid grid-cols-[60px_1fr_auto] gap-3 border-b border-white/[0.06] bg-white/[0.02] px-4 py-2.5 font-code text-[10px] uppercase tracking-[0.14em] text-white/35">
            <span>Type</span>
            <span>Record</span>
            <span>Status</span>
          </div>
          {RECORDS.map((r, i) => (
            <div key={r.label} className="fx-in grid grid-cols-[60px_1fr_auto] items-center gap-3 border-b border-white/[0.04] px-4 py-4 last:border-0" style={d(i * 160)}>
              <span className="font-code text-[11px] text-white/50">{r.type}</span>
              <div className="min-w-0">
                <div className="font-code text-[11.5px] text-white/80">{r.host}</div>
                <div className="truncate font-code text-[11px] text-white/35">{r.value}</div>
              </div>
              <span className="relative inline-flex h-6 min-w-[84px] items-center justify-center rounded-full font-code text-[10.5px]">
                <span className="fx-swap-out absolute inset-0 flex items-center justify-center gap-1.5 rounded-full bg-white/[0.05] text-white/45" style={d(500 + i * 450)}>
                  <span className="h-2.5 w-2.5 animate-spin rounded-full border border-white/40 border-t-transparent" /> checking
                </span>
                <span className="fx-swap-in absolute inset-0 flex items-center justify-center gap-1 rounded-full bg-primary/15 text-primary" style={d(500 + i * 450)}>
                  <Check className="h-3 w-3" /> {r.label}
                </span>
              </span>
            </div>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="fx-in rounded-xl bg-white/[0.03] p-4 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]" style={d(1700)}>
            <div className="font-code text-[10.5px] uppercase tracking-[0.14em] text-white/35">Bounce routing</div>
            <div className="mt-2 font-code text-[11.5px] text-white/70">VERP return-path</div>
            <div className="truncate font-code text-[10.5px] text-white/35">bounce+&lt;send id&gt;@…</div>
          </div>
          <div className="fx-in rounded-xl bg-white/[0.03] p-4 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]" style={d(1850)}>
            <div className="font-code text-[10.5px] uppercase tracking-[0.14em] text-white/35">Hard bounce</div>
            <div className="mt-2 font-code text-[11.5px] text-white/70">auto-suppressed</div>
            <div className="font-code text-[10.5px] text-[#ff8a8a]/80">never retried</div>
          </div>
        </div>

        <div className="fx-stamp pointer-events-none absolute -right-3 -top-3 grid h-20 w-20 place-items-center rounded-full bg-primary text-black shadow-[0_0_50px_hsl(var(--primary)/0.6)]" style={d(2100)}>
          <ShieldCheck className="h-8 w-8" />
        </div>
      </div>
    </Frame>
  );
}

/* Observe: lifecycle timeline + event stream */
const LIFECYCLE = [
  { ev: "email.queued", t: "00:00.000" },
  { ev: "email.sent", t: "00:00.412" },
  { ev: "email.delivered", t: "00:01.208" },
  { ev: "email.opened", t: "04:12.551" },
  { ev: "email.clicked", t: "04:19.003" },
];

export function ObserveVisual({ on }: { on: boolean }) {
  return (
    <Frame title="logs · em_01J… · Welcome" right="5 events">
      <div data-on={on || undefined} className="fx grid gap-5 sm:grid-cols-[1fr_0.9fr]">
        <ol className="relative pl-6">
          <span aria-hidden className="absolute bottom-2 left-[7px] top-2 w-px bg-white/10">
            <span className="fx-grow-y absolute inset-0 origin-top bg-primary" style={d(100)} />
          </span>
          {LIFECYCLE.map((e, i) => (
            <li key={e.ev} className="fx-in relative pb-4 last:pb-0" style={d(150 + i * 220)}>
              <span className="absolute -left-6 top-1 h-3.5 w-3.5 rounded-full bg-[#0a0a0a] shadow-[inset_0_0_0_2px_hsl(var(--primary))]" />
              <div className="font-code text-[12px] text-white/85">{e.ev}</div>
              <div className="font-code text-[10.5px] text-white/35">+{e.t}</div>
            </li>
          ))}
        </ol>

        <div className="space-y-3">
          <div className="fx-in rounded-xl bg-black/50 p-4 font-code text-[11px] leading-[1.75] shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.3)]" style={d(700)}>
            <div className="text-[#9dffd0]">POST your-app.com/webhooks</div>
            <div className="text-white/35">Mailvoidr-Signature: t=…,v1=…</div>
            <div className="mt-1 text-white/70">
              {"{ "}
              <span className="text-[#9dffd0]">"type"</span>: "email.clicked"{" }"}
            </div>
            <div className="fx-pop mt-2 inline-flex items-center gap-1.5 rounded bg-primary/15 px-1.5 py-0.5 text-[10px] text-primary" style={d(1300)}>
              <Check className="h-3 w-3" /> 200 · signature valid
            </div>
          </div>
          <div className="fx-in rounded-xl bg-white/[0.03] p-4 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]" style={d(900)}>
            <div className="flex items-baseline justify-between font-code text-[10.5px] uppercase tracking-[0.14em] text-white/35">
              Opens · 7 days <span className="normal-case tracking-normal text-white/25">illustrative</span>
            </div>
            <div className="mt-3 flex h-16 items-end gap-1.5">
              {[38, 52, 44, 70, 62, 88, 76].map((h, i) => (
                <span key={i} className="fx-bar flex-1 origin-bottom rounded-sm bg-gradient-to-t from-primary/30 to-primary" style={{ height: `${h}%`, ...d(1000 + i * 70) }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* Collaborate: roles + versioned templates */
const MEMBERS = [
  { name: "Ada", role: "owner" },
  { name: "Tunde", role: "admin" },
  { name: "Riya", role: "developer" },
  { name: "Sam", role: "billing" },
  { name: "Lee", role: "viewer" },
];

export function TeamVisual({ on }: { on: boolean }) {
  return (
    <Frame title="workspace · acme" right="5 roles">
      <div data-on={on || undefined} className="fx grid gap-5 sm:grid-cols-2">
        <ul className="space-y-2">
          {MEMBERS.map((m, i) => (
            <li key={m.name} className="fx-in flex items-center gap-3 rounded-xl bg-white/[0.03] px-3.5 py-2.5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]" style={d(i * 110)}>
              <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-primary/40 to-primary/10 text-[11px] font-semibold text-white">
                {m.name[0]}
              </span>
              <span className="text-[13px] text-white/85">{m.name}</span>
              <span className={cn("ml-auto rounded-full px-2 py-0.5 font-code text-[10px]", i === 0 ? "bg-primary/15 text-primary" : "bg-white/[0.05] text-white/45")}>
                {m.role}
              </span>
            </li>
          ))}
        </ul>

        <div className="fx-in rounded-xl bg-white/[0.03] p-4 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]" style={d(300)}>
          <div className="flex items-center gap-2 text-[13px] font-medium text-white">
            <GitBranch className="h-3.5 w-3.5 text-primary" /> welcome-email
          </div>
          <ol className="mt-4 space-y-3 border-l border-white/10 pl-4">
            {[
              { v: "v3", note: "New hero copy", who: "Riya", current: true },
              { v: "v2", note: "Dark-mode button fix", who: "Tunde" },
              { v: "v1", note: "Initial template", who: "Ada" },
            ].map((t, i) => (
              <li key={t.v} className="fx-in relative" style={d(500 + i * 160)}>
                <span className={cn("absolute -left-[21px] top-1.5 h-2 w-2 rounded-full", t.current ? "bg-primary shadow-[0_0_10px_hsl(var(--primary))]" : "bg-white/25")} />
                <div className="flex items-center gap-2 font-code text-[11.5px]">
                  <span className={t.current ? "text-primary" : "text-white/50"}>{t.v}</span>
                  <span className="text-white/75">{t.note}</span>
                </div>
                <div className="font-code text-[10.5px] text-white/30">by {t.who}</div>
              </li>
            ))}
          </ol>
          <div className="fx-pop mt-4 inline-flex rounded-md bg-white/[0.06] px-2 py-1 font-code text-[10.5px] text-white/55" style={d(1100)}>
            {"{{ first_name }}"} · variables
          </div>
        </div>
      </div>
    </Frame>
  );
}

export const CHAPTER_VISUALS: Record<string, (p: { on: boolean }) => ReactElement> = {
  send: SendVisual,
  test: TestVisual,
  verify: VerifyVisual,
  observe: ObserveVisual,
  team: TeamVisual,
};
