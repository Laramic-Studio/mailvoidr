import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Activity, Check, Globe, Inbox, Newspaper, Webhook, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal, RevealText, SectionLabel } from "./RevealText";
import { prefersReducedMotion } from "./useSmoothScroll";

/*
 * Platform: a bento of short cards. Each card is an icon, a title and one sentence
 * (key words bright, the rest muted), with faint line art that runs off the card edges.
 */

/** Plays once, the first time the element scrolls into view. */
function useSeen<T extends Element>() {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      setOn(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, on] as const;
}

/* ---------- line art ---------- */

function DnsArt({ on }: { on: boolean }) {
  const rows = [
    ["TXT", "_mailvoidr-verify", "mailvoidr-verification=8f3a…"],
    ["CNAME", "mail._domainkey", "mail._domainkey.mailvoidr.com"],
    ["TXT", "@", "v=spf1 include:spf.mailvoidr.com ~all"],
  ];
  return (
    <div aria-hidden className="absolute -right-24 top-1/2 hidden w-[62%] -translate-y-1/2 space-y-2 md:block">
      {rows.map(([type, host, value], i) => (
        <div key={host} className="flex items-center gap-4 rounded-lg border border-[#2b2b2b] bg-[#1a1a1a]/60 px-4 py-2.5 font-code text-[11.5px]">
          <span
            className={cn(
              "grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-colors duration-500",
              on ? "border-primary/50 bg-primary/15 text-primary" : "border-[#333] text-transparent",
            )}
            style={{ transitionDelay: on ? `${500 + i * 400}ms` : "0ms" }}
          >
            <Check className="h-3 w-3" />
          </span>
          <span className="w-11 text-white/30">{type}</span>
          <span className="w-36 truncate text-white/60">{host}</span>
          <span className="truncate text-white/25">{value}</span>
        </div>
      ))}
    </div>
  );
}

function WebhookArt({ on }: { on: boolean }) {
  const events = ["email.delivered", "email.opened", "email.bounced"];
  return (
    <div aria-hidden className="absolute inset-x-0 bottom-5 space-y-3">
      {events.map((e, i) => (
        <div key={e} className="relative flex items-center gap-3 pl-6">
          <span className="absolute inset-x-0 top-1/2 border-t border-dashed border-white/[0.09]" />
          <span
            className={cn(
              "relative rounded-full border border-[#2b2b2b] bg-[#161616] px-2.5 py-1 font-code text-[10px] transition-all duration-500",
              on ? "translate-x-0 text-white/60 opacity-100" : "-translate-x-3 text-white/30 opacity-0",
            )}
            style={{ transitionDelay: on ? `${i * 140}ms` : "0ms" }}
          >
            {e}
          </span>
          <span
            className={cn("relative ml-auto mr-6 rounded-full bg-[#161616] px-1.5 font-code text-[10px] transition-colors duration-500", on ? "text-primary" : "text-white/20")}
            style={{ transitionDelay: on ? `${400 + i * 140}ms` : "0ms" }}
          >
            200
          </span>
        </div>
      ))}
    </div>
  );
}

function InboxArt({ on }: { on: boolean }) {
  // Faint generated addresses running off both edges; the middle row is blurred, one gets new mail.
  const rows: [string, string][][] = [
    [["signup-test", "7d"], ["qa-run-4821", "24h"]],
    [["ci-7f3a2e", "24h"], ["otp-check", "30d"]],
    [["invite-flow", "never"], ["reset-pw-12", "7d"]],
  ];
  return (
    <div aria-hidden className="absolute -left-10 -right-12 bottom-5 space-y-2">
      {rows.map((row, r) => (
        <div key={r} className={cn("grid grid-cols-2 gap-2", r === 1 && "blur-[2.5px]", r === 2 && "translate-x-8")}>
          {row.map(([name, ttl]) => {
            const lit = on && name === "qa-run-4821";
            return (
              <span
                key={name}
                className={cn(
                  "flex h-10 items-center justify-between gap-2 rounded-lg border px-3 font-code text-[11px] transition-colors duration-700",
                  lit ? "border-primary/40 bg-primary/[0.06] text-white/85" : "border-[#2b2b2b] text-white/30",
                )}
                style={{ transitionDelay: lit ? "600ms" : "0ms" }}
              >
                <span className="truncate">
                  {name}
                  <span className={lit ? "text-white/40" : "text-white/15"}>@your-sandbox</span>
                </span>
                {lit ? (
                  <span className="flex shrink-0 items-center gap-1.5 text-primary">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" /> new
                  </span>
                ) : (
                  <span className="shrink-0 text-white/20">{ttl}</span>
                )}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function ChartArt({ on }: { on: boolean }) {
  const pts = [44, 40, 47, 45, 53, 50, 58, 55, 63, 61, 69, 66, 74, 72, 80];
  const w = 600;
  const h = 150;
  const step = w / (pts.length - 1);
  const d = pts.map((v, i) => `${i === 0 ? "M" : "L"}${i * step},${h - (v / 100) * h}`).join(" ");
  const last = pts[pts.length - 1];
  return (
    <div aria-hidden className="absolute inset-x-0 bottom-0 h-[42%]">
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="h-full w-full overflow-visible">
        {[0.3, 0.6, 0.9].map((y) => (
          <line key={y} x1="0" x2={w} y1={h * y} y2={h * y} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />
        ))}
        <path
          d={d}
          pathLength={1}
          fill="none"
          stroke="hsl(var(--primary))"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
          strokeDasharray="1"
          strokeDashoffset={on ? 0 : 1}
          style={{ transition: "stroke-dashoffset 2s cubic-bezier(0.22,1,0.36,1)" }}
        />
      </svg>
      <span
        className={cn("absolute right-0 h-2 w-2 -translate-y-1/2 translate-x-1/2 rounded-full bg-primary transition-opacity duration-500", on ? "opacity-100" : "opacity-0")}
        style={{ top: `${100 - last}%`, transitionDelay: on ? "1.8s" : "0ms" }}
      />
    </div>
  );
}

function NewsletterArt({ on }: { on: boolean }) {
  return (
    <div aria-hidden className="absolute -bottom-12 right-8 hidden h-[75%] w-[50%] md:block">
      {[2, 1, 0].map((i) => (
        <div
          key={i}
          className="absolute inset-0 rounded-lg border border-[#2b2b2b] bg-[#1a1a1a] transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: on ? `translate(${i * 26}px, ${-i * 14}px) rotate(${i * 3}deg)` : "none", opacity: 1 - i * 0.3 }}
        >
          {i === 0 ? (
            <div className="p-5 font-code text-[11px]">
              <div className="flex items-center justify-between">
                <span className="text-white/60">November product update</span>
                <span className={cn("transition-colors duration-500", on ? "text-primary" : "text-white/30")}>{on ? "sending" : "scheduled"}</span>
              </div>
              <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.07]">
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-[2400ms] ease-[cubic-bezier(0.65,0,0.35,1)]"
                  style={{ width: on ? "68%" : "0%", transitionDelay: "500ms" }}
                />
              </div>
              <div className="mt-5 space-y-2">
                {[78, 92, 64].map((wd) => (
                  <div key={wd} className="h-1.5 rounded-full bg-white/[0.06]" style={{ width: `${wd}%` }} />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

/* ---------- cards ---------- */

type Tile = {
  key: string;
  icon: LucideIcon;
  title: string;
  /** One sentence; parts in `bright` are lit, the rest stay muted. */
  sentence: (string | { bright: string })[];
  points?: string[];
  plan?: string;
  to: string;
  span: string;
  art: (on: boolean) => ReactNode;
};

const TILES: Tile[] = [
  {
    key: "domains",
    icon: Globe,
    title: "Domains",
    sentence: ["Add a domain and we generate the records. Once they resolve, ", { bright: "every message is DKIM-signed as you" }, "."],
    points: ["Ownership, DKIM and SPF records", "Copy-paste DNS values", "DKIM signing on every send"],
    to: "/docs/verify-domain",
    span: "md:col-span-2",
    art: (on) => <DnsArt on={on} />,
  },
  {
    key: "webhooks",
    icon: Webhook,
    title: "Webhooks",
    sentence: [{ bright: "Every event, signed" }, " and pushed to your endpoint, with a history you can replay."],
    plan: "Starter+",
    to: "/docs/webhooks",
    span: "",
    art: (on) => <WebhookArt on={on} />,
  },
  {
    key: "inboxes",
    icon: Inbox,
    title: "Virtual emails",
    sentence: [{ bright: "Disposable inboxes" }, " for QA and CI, with the expiry you choose."],
    to: "/docs/temporary-inboxes",
    span: "",
    art: (on) => <InboxArt on={on} />,
  },
  {
    key: "analytics",
    icon: Activity,
    title: "Analytics",
    sentence: ["Volume, deliverability, opens and clicks, ", { bright: "by every domain you send from" }, "."],
    plan: "Starter+",
    to: "/docs/api-reference",
    span: "md:col-span-2",
    art: (on) => <ChartArt on={on} />,
  },
  {
    key: "newsletters",
    icon: Newspaper,
    title: "Newsletters",
    sentence: ["Audiences, sign-up forms and campaigns, ", { bright: "next to your transactional mail" }, ". One workspace, one bill."],
    to: "/features",
    span: "md:col-span-2",
    art: (on) => <NewsletterArt on={on} />,
  },
];

function BentoTile({ tile, delay }: { tile: Tile; delay: number }) {
  const [ref, on] = useSeen<HTMLAnchorElement>();
  const Icon = tile.icon;
  const wide = tile.span.includes("col-span-2");
  return (
    <Reveal delay={delay} className={cn("flex", tile.span)}>
      <Link
        ref={ref}
        to={tile.to}
        className="group relative flex h-[270px] w-full flex-col overflow-hidden rounded-xl border border-[#2b2b2b] bg-[#161616] p-6 transition-colors duration-500 hover:border-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
      >
        {tile.art(on)}
        <div className={cn("relative", wide ? "max-w-[46%] max-md:max-w-none" : "")}>
          <div className="flex items-center gap-2.5">
            <Icon className="h-[18px] w-[18px] text-white/70 transition-colors duration-300 group-hover:text-primary" strokeWidth={1.6} />
            <h3 className="text-[17px] font-medium tracking-tight text-white">{tile.title}</h3>
            {tile.plan ? <span className="rounded border border-[#2b2b2b] px-1.5 py-0.5 font-code text-[9.5px] text-white/40">{tile.plan}</span> : null}
          </div>
          <p className="mt-3 text-[14.5px] leading-relaxed text-white/45">
            {tile.sentence.map((part, i) => (typeof part === "string" ? <span key={i}>{part}</span> : <span key={i} className="text-white/90">{part.bright}</span>))}
          </p>
        </div>
        {tile.points ? (
          <ul className="relative mt-auto space-y-1.5 text-[13.5px] text-white/80">
            {tile.points.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-white/50" /> {p}
              </li>
            ))}
          </ul>
        ) : null}
      </Link>
    </Reveal>
  );
}

export function FeatureRail() {
  return (
    <section data-testid="landing-rail" className="relative py-[72px] text-white md:py-[86px]">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <SectionLabel>Platform</SectionLabel>
        <RevealText
          className="mt-4 max-w-[18ch] font-sora text-[clamp(2.1rem,3.8vw,3.4rem)] font-medium leading-[1.04] tracking-[-0.045em]"
          text="Everything after the send."
        />

        <div className="mt-10 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {TILES.map((t, i) => (
            <BentoTile key={t.key} tile={t} delay={(i % 3) * 0.06} />
          ))}
        </div>

        <p className="mt-6 text-[clamp(1.15rem,1.6vw,1.4rem)] tracking-tight">
          <span className="text-white">Use one or all.</span>{" "}
          <span className="text-white/45">Everything after the send, in one workspace.</span>
        </p>
      </div>
    </section>
  );
}
