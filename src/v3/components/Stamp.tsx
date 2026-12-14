import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { MARK } from "./ui";

/* Flat inks used across the whole set. */
const N = "#0c1410";
const G = "#3ecf8e";
const P = "#0f3527";
const M = "#a9efcd";
const F = "#eef3ef";
const O = "#ff6b3d";

const W = 240;
const H = 300;

/** Perforated outline: half-circle bites every 15 units. */
const PERF = (() => {
  const r = 4.6;
  const step = 15;
  const side = (n: number, dx: number, dy: number) => {
    const gap = (step - r * 2) / 2;
    let s = "";
    for (let i = 0; i < n; i++) s += `l${dx * gap} ${dy * gap}a${r} ${r} 0 0 0 ${dx * r * 2} ${dy * r * 2}l${dx * gap} ${dy * gap}`;
    return s;
  };
  return `M0 0${side(W / step, 1, 0)}${side(H / step, 0, 1)}${side(W / step, -1, 0)}${side(H / step, 0, -1)}Z`;
})();

/** A tiny envelope used as a recurring character in the set. */
function Env({ x, y, w, r = 0, body = F, flap = M }: { x: number; y: number; w: number; r?: number; body?: string; flap?: string }) {
  const h = w * 0.64;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.04} fill={body} />
      <path d={`M${-w / 2} ${-h / 2}L0 ${h * 0.12}L${w / 2} ${-h / 2}Z`} fill={flap} />
    </g>
  );
}

/* Art area is 212 x 222, clipped to the frame. */
const ART: Record<string, { bg: string; art: ReactNode }> = {
  agent: {
    bg: G,
    art: (
      <>
        <path d="M106 222V158" stroke={N} strokeWidth="10" />
        <rect x="62" y="96" width="88" height="70" rx="14" fill={N} />
        <path d="M84 96V62M128 96V62" stroke={N} strokeWidth="14" strokeLinecap="round" />
        <path d="M0 0H212V40H140Q128 40 128 52H84Q84 40 72 40H0Z" fill={F} />
        <path d="M84 118l14 13-14 13M106 146h22" stroke={G} strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  send: {
    bg: P,
    art: (
      <>
        <circle cx="212" cy="0" r="150" fill="#17513a" />
        <circle cx="212" cy="0" r="104" fill="#1f7350" />
        <circle cx="212" cy="0" r="58" fill={G} />
        <path d="M22 132 190 40 128 188 96 144Z" fill={F} />
        <path d="M190 40 96 144 90 190 112 166Z" fill={M} />
        <path d="M22 132 190 40 96 144Z" fill={F} />
        <path d="M24 206 66 170M8 178l28-24" stroke={G} strokeWidth="6" strokeLinecap="round" />
      </>
    ),
  },
  sandbox: {
    bg: O,
    art: (
      <>
        <circle cx="158" cy="54" r="26" fill={F} />
        <path d="M0 126Q54 84 112 120T212 108V222H0Z" fill="#ffa37f" />
        <Env x={98} y={120} w={108} r={-24} />
        <path d="M0 150Q60 118 118 152T212 140V222H0Z" fill="#ffc9b3" />
        <path d="M0 188Q70 156 130 186T212 180V222H0Z" fill={F} />
      </>
    ),
  },
  inbox: {
    bg: M,
    art: (
      <>
        <path d="M96 222V150h26v72Z" fill={P} />
        <path d="M34 92a38 38 0 0 1 38-38h74a38 38 0 0 1 38 38v66H34Z" fill={N} />
        <path d="M34 92a38 38 0 0 1 76 0v66H34Z" fill={G} />
        <path d="M48 92a24 24 0 0 1 48 0v52H48Z" fill={P} />
        <Env x={74} y={122} w={58} r={-8} />
        <path d="M146 100V46h26v18h-18" fill={O} />
        <rect x="142" y="46" width="8" height="60" fill={O} />
      </>
    ),
  },
  domain: {
    bg: F,
    art: (
      <>
        <path d="M86 130 62 214l34-16 16 30 20-84Z" fill={P} />
        <path d="M126 130l24 84-34-16-16 30-18-84Z" fill="#17513a" />
        <path d="M106 26c14 0 18 12 31 16s27-2 35 10-1 23 1 36 14 22 8 35-21 12-30 22-11 24-25 26-20-11-32-12-26 8-37-1-5-23-13-33-23-16-22-30 15-18 20-30 2-27 15-34 22 4 34 1 8-6 15-6Z" fill={O} />
        <circle cx="106" cy="96" r="46" fill="#e2542a" />
        <g transform="translate(77 67) scale(.113)" fill={F}>
          <path d={MARK.top} />
          <path d={MARK.body} />
          <path d={MARK.bottom} />
        </g>
      </>
    ),
  },
  webhook: {
    bg: "#17513a",
    art: (
      <>
        <path d="M0 150q18-14 35 0t36 0 35 0 36 0 35 0 35 0V222H0Z" fill={P} />
        <path d="M128 0V128a36 36 0 1 1-72 0V112" fill="none" stroke={F} strokeWidth="12" strokeLinecap="round" />
        <path d="M56 94 40 128h26Z" fill={F} />
        <Env x={70} y={160} w={92} r={14} body={G} flap={M} />
        <circle cx="128" cy="22" r="13" fill={O} />
      </>
    ),
  },
  analytics: {
    bg: N,
    art: (
      <>
        <circle cx="106" cy="126" r="74" fill={G} />
        <path d="M0 126H212V222H0Z" fill={N} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const h = [26, 48, 38, 66, 56, 84, 74][i];
          return <rect key={i} x={10 + i * 28} y={222 - h} width="22" height={h} fill={i === 5 ? O : i % 2 ? M : "#1f7350"} />;
        })}
        <path d="M0 126H212" stroke={M} strokeWidth="3" />
      </>
    ),
  },
  keys: {
    bg: G,
    art: (
      <>
        <g transform="rotate(-38 106 111)">
          <circle cx="54" cy="111" r="44" fill={N} />
          <circle cx="44" cy="111" r="14" fill={G} />
          <rect x="90" y="101" width="120" height="20" fill={N} />
          <path d="M150 121h16v26h-16zM180 121h20v36h-20z" fill={N} />
        </g>
        <g transform="rotate(34 106 111)">
          <circle cx="54" cy="111" r="36" fill={F} />
          <circle cx="44" cy="111" r="11" fill={G} />
          <rect x="84" y="103" width="112" height="16" fill={F} />
          <path d="M146 103h14V80h-14zM172 103h16V72h-16z" fill={F} />
        </g>
      </>
    ),
  },
  smtp: {
    bg: M,
    art: (
      <>
        <path d="M0 222V106a106 106 0 0 1 212 0v116Z" fill="#1f7350" />
        <path d="M24 222V112a82 82 0 0 1 164 0v110Z" fill={P} />
        <path d="M46 222V118a60 60 0 0 1 120 0v104Z" fill={N} />
        <path d="M66 176V118a40 40 0 0 1 80 0v58a14 14 0 0 1-14 14H80a14 14 0 0 1-14-14Z" fill={O} />
        <path d="M78 130v-10a28 28 0 0 1 56 0v10Z" fill={F} />
        <circle cx="84" cy="164" r="8" fill={F} />
        <circle cx="128" cy="164" r="8" fill={F} />
        <path d="M82 190 46 222M130 190l36 32M68 206h76" stroke={M} strokeWidth="6" />
      </>
    ),
  },
  templates: {
    bg: P,
    art: (
      <>
        <rect x="76" y="20" width="108" height="142" rx="4" fill="#1f7350" transform="rotate(10 130 91)" />
        <rect x="54" y="34" width="108" height="142" rx="4" fill={G} transform="rotate(2 108 105)" />
        <g transform="rotate(-7 90 128)">
          <rect x="34" y="50" width="112" height="152" rx="4" fill={F} />
          <rect x="46" y="62" width="88" height="46" fill={O} />
          <circle cx="112" cy="84" r="12" fill={F} />
          <path d="M46 124h88M46 140h64" stroke={N} strokeWidth="7" />
          <rect x="46" y="160" width="46" height="20" rx="4" fill={N} />
        </g>
      </>
    ),
  },
  logs: {
    bg: F,
    art: (
      <>
        <path d="M0 160Q50 104 106 144T212 118V222H0Z" fill={M} />
        <path d="M0 196Q70 150 130 186T212 168V222H0Z" fill={G} />
        <path d="M18 206C64 168 18 132 70 116s66 34 88-6-30-50 4-74" fill="none" stroke={N} strokeWidth="6" strokeDasharray="1 14" strokeLinecap="round" />
        <path d="M166 8c18 0 30 13 30 29 0 20-30 45-30 45s-30-25-30-45c0-16 12-29 30-29Z" fill={O} />
        <circle cx="166" cy="37" r="11" fill={F} />
        <circle cx="18" cy="206" r="9" fill={N} />
      </>
    ),
  },
  teams: {
    bg: "#1f7350",
    art: (
      <>
        {(
          [
            [62, 62, 0.8, F],
            [150, 96, 1, M],
            [76, 164, 1.1, F],
          ] as const
        ).map(([x, y, s, c], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            <path d="M-52 14Q-20 26 8 8L30-10q12-8 20 2l14 4-13 7Q44 34 6 34-30 34-52 14Z" fill={c} />
            <path d="M-12 14Q-34-20-18-48 14-34 16 6Z" fill={i === 1 ? G : M} />
            <circle cx="43" cy="-4" r="3" fill={N} />
            <Env x={66} y={14} w={22} r={14} body={O} flap="#ffa37f" />
          </g>
        ))}
      </>
    ),
  },
  tracking: {
    bg: N,
    art: (
      <>
        <path d="M6 111Q106 6 206 111 106 216 6 111Z" fill={F} />
        <circle cx="106" cy="111" r="46" fill={G} />
        <circle cx="106" cy="111" r="24" fill={N} />
        <path d="M112 100l52 20-22 8-9 22Z" fill={O} />
        <path d="M30 40 44 58M106 14v22M182 40 168 58" stroke={M} strokeWidth="7" strokeLinecap="round" />
      </>
    ),
  },
  newsletters: {
    bg: O,
    art: (
      <>
        {[96, 70, 44].map((r, i) => (
          <circle key={r} cx="106" cy="82" r={r} fill={["#ff8f69", "#ffb59a", F][i]} />
        ))}
        <path d="M106 82 62 222h88Z" fill={N} />
        <path d="M80 166h52M90 134h32M70 198h72" stroke={O} strokeWidth="6" />
        <Env x={106} y={76} w={50} body={G} flap={M} />
      </>
    ),
  },
};

export interface StampInfo {
  id: keyof typeof ART & string;
  name: string;
  value: string;
}

export const STAMPS: (StampInfo & { desc: string; doc: string; plan?: string })[] = [
  { id: "agent", name: "Agents", value: "MCP", desc: "Your coding agent gets its own tools for testing, sending and looking things up.", doc: "/v3/agents" },
  { id: "send", name: "Sending", value: "202", desc: "One POST queues the message. We relay it, retry it and parse the bounces.", doc: "/docs/send-first-email" },
  { id: "sandbox", name: "Sandbox", value: ":587", desc: "An inbox that catches test mail and scores it for spam and HTML support.", doc: "/docs/testing-overview" },
  { id: "domain", name: "Domains", value: "DKIM", desc: "Copy three DNS records, press verify. Mail is signed as you from then on.", doc: "/docs/verify-domain" },
  { id: "inbox", name: "Virtual inboxes", value: "TTL", desc: "Throwaway addresses for signup tests. They expire on their own.", doc: "/docs/temporary-inboxes" },
  { id: "webhook", name: "Webhooks", value: "9", desc: "Nine signed events sent to your app, with replay when your server was down.", doc: "/docs/webhooks", plan: "Starter and up" },
  { id: "keys", name: "API keys", value: "Test · Live", desc: "Scoped keys. Test keys cannot send real mail, and any key can be revoked.", doc: "/docs/authentication" },
  { id: "smtp", name: "SMTP", value: ":2525", desc: "Anything that speaks SMTP can send through the same pipeline as the API.", doc: "/docs/smtp" },
  { id: "logs", name: "Logs", value: "A to B", desc: "Every message keeps its own timeline, so you can answer where it went.", doc: "/docs/api-reference" },
  { id: "templates", name: "Templates", value: "{{ }}", desc: "Versioned HTML with variables, plus a marketplace of designs to copy.", doc: "/docs/templates", plan: "Starter and up" },
  { id: "newsletters", name: "Newsletters", value: "Audiences", desc: "Signup forms, audiences and campaigns, without a second email tool.", doc: "/docs/introduction" },
  { id: "analytics", name: "Analytics", value: "Daily", desc: "Volume, deliverability, opens and clicks, split by domain and template.", doc: "/docs/api-reference", plan: "Starter and up" },
  { id: "tracking", name: "Opens and clicks", value: "Optional", desc: "Switch it on per message. Off means no pixel and no rewritten links.", doc: "/docs/send-first-email", plan: "Starter and up" },
  { id: "teams", name: "Teams", value: "Roles", desc: "Shared workspaces where each person gets only the access they need.", doc: "/docs/authentication", plan: "Roles on Growth and up" },
];

export function Stamp({ stamp, className, paper = "#f7faf8" }: { stamp: StampInfo; className?: string; paper?: string }) {
  const { bg, art } = ART[stamp.id];
  const clip = `clip-${stamp.id}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${stamp.name} stamp`} className={cn("block h-auto w-full", className)}>
      <defs>
        <clipPath id={clip}>
          <rect width="212" height="222" />
        </clipPath>
      </defs>
      <path d={PERF} fill={paper} />
      <g transform="translate(14 14)">
        <g clipPath={`url(#${clip})`}>
          <rect width="212" height="222" fill={bg} />
          {art}
        </g>
        <text x="0" y="246" fontSize="15" fontWeight="600" fill={N} fontFamily="'Mona Sans', sans-serif">
          {stamp.name}
        </text>
        <text x="0" y="264" fontSize="11" fill={N} fillOpacity=".62" fontFamily="'Mona Sans', sans-serif">
          Mailvoidr
        </text>
        <text x="212" y="263" textAnchor="end" fontSize={stamp.value.length > 6 ? 13 : 22} fontWeight="650" fill={N} letterSpacing="-.3" fontFamily="'Mona Sans', sans-serif">
          {stamp.value}
        </text>
      </g>
    </svg>
  );
}
