import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import { PRODUCT_MENU } from "@/content/marketing/nav";
import { cn } from "@/lib/utils";

/* ---------- isometric line drawings for the feature cards ---------- */

const STROKE = "rgba(255,255,255,0.6)";
const ANNOT = "hsl(var(--primary))";

/** An isometric box: (x, y) is the back corner of its top face. */
function IsoBox({ x, y, w, d, h, hatch = true }: { x: number; y: number; w: number; d: number; h: number; hatch?: boolean }) {
  const c = 0.866;
  const p1 = [x + w * c, y + w * 0.5];
  const p2 = [x + w * c - d * c, y + w * 0.5 + d * 0.5];
  const p3 = [x - d * c, y + d * 0.5];
  const pt = (p: number[], dy = 0) => `${p[0]},${p[1] + dy}`;
  const lines = [];
  if (hatch) {
    for (let t = 0.12; t < 1; t += 0.12) {
      const hx = p2[0] + (p1[0] - p2[0]) * t;
      const hy = p2[1] + (p1[1] - p2[1]) * t;
      lines.push(<line key={t} x1={hx} y1={hy + 2} x2={hx} y2={hy + h - 2} stroke="rgba(255,255,255,0.14)" strokeWidth="0.8" />);
    }
  }
  return (
    <g strokeLinejoin="round">
      <polygon points={`${pt(p3)} ${pt(p2)} ${pt(p2, h)} ${pt(p3, h)}`} fill="#171717" stroke={STROKE} strokeWidth="1" />
      <polygon points={`${pt(p2)} ${pt(p1)} ${pt(p1, h)} ${pt(p2, h)}`} fill="#121212" stroke={STROKE} strokeWidth="1" />
      {lines}
      <polygon points={`${x},${y} ${pt(p1)} ${pt(p2)} ${pt(p3)}`} fill="#1f1f1f" stroke={STROKE} strokeWidth="1" />
    </g>
  );
}

function Note({ x1, y1, x2, y2, text, anchor = "start" }: { x1: number; y1: number; x2: number; y2: number; text: string; anchor?: "start" | "end" }) {
  return (
    <g>
      <circle cx={x1} cy={y1} r="1.8" fill={ANNOT} />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={ANNOT} strokeWidth="0.7" strokeOpacity="0.8" />
      <text x={x2 + (anchor === "start" ? 3 : -3)} y={y2 + 2.5} fontSize="7" fill={ANNOT} textAnchor={anchor} className="font-code">
        {text}
      </text>
    </g>
  );
}

function SandboxArt() {
  // An open tray with a letter lying in it.
  return (
    <svg viewBox="0 0 240 150" className="iso-in h-full w-full">
      <IsoBox x={120} y={36} w={80} d={80} h={26} />
      <polygon points="120,44 182,76 120,108 58,76" fill="#0e0e0e" stroke="rgba(255,255,255,0.35)" strokeWidth="0.8" />
      <g className="iso-float">
        <polygon points="120,58 156,76 120,94 84,76" fill="#1d1d1d" stroke={STROKE} strokeWidth="1" />
        <polyline points="84,76 120,82 156,76" fill="none" stroke={STROKE} strokeWidth="0.9" />
      </g>
      <Note x1={150} y1={73} x2={200} y2={40} text="mvdr_test_…" />
      <Note x1={70} y1={96} x2={34} y2={124} text="never delivered" anchor="end" />
    </svg>
  );
}

function SendArt() {
  // A request block, and the email leaving it.
  return (
    <svg viewBox="0 0 240 150" className="iso-in h-full w-full">
      <IsoBox x={70} y={58} w={44} d={44} h={30} />
      <path d="M92 64 C 120 40, 150 40, 172 56" fill="none" stroke={ANNOT} strokeWidth="1" strokeDasharray="3 3" className="iso-flow" />
      <g className="iso-float">
        <polygon points="186,52 210,64 186,76 162,64" fill="#1d1d1d" stroke={STROKE} strokeWidth="1" />
        <polyline points="162,64 186,69 210,64" fill="none" stroke={STROKE} strokeWidth="0.9" />
      </g>
      <Note x1={70} y1={70} x2={30} y2={36} text="POST /mail/send" anchor="start" />
      <Note x1={196} y1={74} x2={214} y2={112} text="202 queued" anchor="end" />
    </svg>
  );
}

function WebhookArt() {
  // Your app on one side, the event travelling over to it.
  return (
    <svg viewBox="0 0 240 150" className="iso-in h-full w-full">
      <IsoBox x={62} y={62} w={34} d={34} h={34} />
      <IsoBox x={176} y={46} w={34} d={34} h={50} />
      <path d="M78 66 C 110 20, 150 20, 176 50" fill="none" stroke={ANNOT} strokeWidth="1" strokeDasharray="3 3" className="iso-flow" />
      <polygon points="176,50 168,47 172,42" fill={ANNOT} />
      <Note x1={128} y1={32} x2={128} y2={12} text="email.delivered" anchor="start" />
      <Note x1={192} y1={86} x2={222} y2={120} text="200" anchor="start" />
      <Note x1={50} y1={100} x2={24} y2={128} text="v1=5f2c…" anchor="end" />
    </svg>
  );
}

function DomainArt() {
  // Three records stacked, the top one ticked.
  return (
    <svg viewBox="0 0 240 150" className="iso-in h-full w-full">
      <IsoBox x={120} y={70} w={70} d={70} h={10} />
      <IsoBox x={120} y={52} w={70} d={70} h={10} />
      <IsoBox x={120} y={34} w={70} d={70} h={10} />
      <path d="M108 69 l 8 6 l 14 -12" fill="none" stroke={ANNOT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="iso-tick" pathLength={1} />
      <Note x1={178} y1={73} x2={212} y2={48} text="DKIM" />
      <Note x1={178} y1={91} x2={212} y2={84} text="SPF" />
      <Note x1={62} y1={109} x2={30} y2={128} text="TXT verify" anchor="end" />
    </svg>
  );
}

function TeamArt() {
  // One workspace, three people with different access.
  return (
    <svg viewBox="0 0 240 150" className="iso-in h-full w-full">
      <IsoBox x={120} y={58} w={90} d={90} h={8} hatch={false} />
      <IsoBox x={120} y={58} w={20} d={20} h={18} />
      <IsoBox x={160} y={80} w={20} d={20} h={12} />
      <IsoBox x={82} y={80} w={20} d={20} h={12} />
      <Note x1={120} y1={64} x2={120} y2={24} text="owner" anchor="start" />
      <Note x1={168} y1={92} x2={212} y2={60} text="admin" />
      <Note x1={80} y1={94} x2={34} y2={124} text="member" anchor="end" />
    </svg>
  );
}

function AgentArt() {
  // An assistant asking the API about a send. Not built yet, so drawn faint.
  return (
    <svg viewBox="0 0 240 150" className="iso-in h-full w-full opacity-60">
      <rect x="28" y="40" width="92" height="34" rx="8" fill="#1d1d1d" stroke={STROKE} strokeWidth="1" />
      <line x1="40" y1="53" x2="104" y2="53" stroke="rgba(255,255,255,0.3)" strokeWidth="3" strokeLinecap="round" />
      <line x1="40" y1="63" x2="86" y2="63" stroke="rgba(255,255,255,0.2)" strokeWidth="3" strokeLinecap="round" />
      <path d="M120 60 C 145 60, 150 80, 168 84" fill="none" stroke={ANNOT} strokeWidth="1" strokeDasharray="3 3" className="iso-flow" />
      <IsoBox x={186} y={70} w={30} d={30} h={26} />
      <Note x1={74} y1={74} x2={50} y2={120} text="did it deliver?" anchor="end" />
      <Note x1={196} y1={96} x2={214} y2={128} text="soon" anchor="end" />
    </svg>
  );
}

type Preview = { tag: string; title: string; art: ReactNode };

/** One large preview per menu item, keyed by the item's icon id. */
const PREVIEWS: Record<string, Preview> = {
  send: { tag: "Send", title: "One call, and your email is queued", art: <SendArt /> },
  test: { tag: "Sandbox", title: "Catch test mail before it reaches anyone", art: <SandboxArt /> },
  verify: { tag: "Domains", title: "Send as your brand with DKIM and SPF", art: <DomainArt /> },
  observe: { tag: "Logs and webhooks", title: "Every event, signed and replayable", art: <WebhookArt /> },
  team: { tag: "Teams", title: "Roles and access for everyone on the project", art: <TeamArt /> },
  agent: { tag: "MCP · Coming soon", title: "Ask your AI assistant how a send went", art: <AgentArt /> },
};

/* ---------- the menu ---------- */

/** "Product ▾" in the header: a wide panel that opens on hover for mice, on click or Enter for everyone. */
export function ProductMenu() {
  const [open, setOpen] = useState(false);
  const [top, setTop] = useState(72);
  const [preview, setPreview] = useState<string>("test");
  const root = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const { pathname, hash } = useLocation();
  const panelId = useId();

  useEffect(() => setOpen(false), [pathname, hash]);

  // Sit the panel just under the header.
  useLayoutEffect(() => {
    if (!open || !root.current) return;
    const header = root.current.closest("header");
    const bottom = (header ?? root.current).getBoundingClientRect().bottom;
    setTop(Math.round(bottom) + 8);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        root.current?.querySelector<HTMLButtonElement>("button")?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const hoverOpen = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hoverClose = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    closeTimer.current = window.setTimeout(() => setOpen(false), 160);
  };
  const close = () => setOpen(false);

  return (
    <div ref={root} className="relative" onPointerEnter={hoverOpen} onPointerLeave={hoverClose}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="menu"
        data-testid="nav-product"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-[15px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
          open ? "text-foreground" : "text-muted-foreground hover:text-foreground",
        )}
      >
        Product
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform duration-300", open && "rotate-180")} />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            id={panelId}
            role="menu"
            initial={{ opacity: 0, y: -6, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -4, x: "-50%" }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            style={{ top }}
            className="fixed left-1/2 z-50 w-[min(94vw,1080px)] rounded-xl border border-[#2b2b2b] bg-[#141414] p-7 text-white shadow-[0_30px_80px_-24px_rgba(0,0,0,0.85)] lg:p-9"
          >
            {/* invisible bridge so the pointer can travel from the button to the panel */}
            <span aria-hidden className="absolute -top-8 left-0 right-0 h-8" />

            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-10">
              <div className="flex flex-col">
                <h2 className="font-sora text-[26px] font-medium tracking-[-0.03em]">Product</h2>
                <p className="mt-2 max-w-[40ch] text-[14px] leading-relaxed text-white/55">
                  One API to send, test and track every email your app sends.
                </p>
                <ul className="mt-5 grid gap-0.5 sm:grid-cols-2">
                  {PRODUCT_MENU.map((item) => {
                    const on = item.icon === preview;
                    const inner = (
                      <>
                        <span className="flex items-center gap-2 text-[14.5px] text-white/90">
                          {item.title}
                          {item.soon ? (
                            <span className="font-code text-[9.5px] uppercase tracking-[0.08em] text-amber-200/80">Soon</span>
                          ) : null}
                        </span>
                        <span className="mt-0.5 block text-[12.5px] leading-snug text-white/45">{item.desc}</span>
                      </>
                    );
                    const cls = cn(
                      "block rounded-lg px-3 py-2.5 outline-none transition-colors",
                      on ? "bg-white/[0.06]" : "hover:bg-white/[0.04]",
                    );
                    return (
                      <li key={item.title} onPointerEnter={() => setPreview(item.icon)} onFocus={() => setPreview(item.icon)}>
                        {item.to ? (
                          <Link to={item.to} role="menuitem" onClick={close} className={cls}>
                            {inner}
                          </Link>
                        ) : (
                          <span tabIndex={0} className={cls}>
                            {inner}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* the preview follows whatever you point at */}
              <div className="hidden flex-col sm:flex">
                <div className="relative aspect-[16/9] overflow-hidden rounded-lg border border-[#262626] bg-[#1a1a1a] bg-[radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:16px_16px]">
                  <div key={preview} className="absolute inset-0 p-4">
                    {PREVIEWS[preview].art}
                  </div>
                </div>
                <div key={`t-${preview}`} className="animate-fade">
                  <p className="mt-4 font-code text-[10.5px] uppercase tracking-[0.12em] text-white/40">{PREVIEWS[preview].tag}</p>
                  <p className="mt-1.5 font-sora text-[19px] font-medium leading-snug tracking-[-0.02em] text-white/90">{PREVIEWS[preview].title}</p>
                </div>
              </div>
            </div>

            {/* footer strip */}
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#262626] pt-5 text-[13px]">
              <Link to="/features" role="menuitem" onClick={close} className="inline-flex items-center gap-1.5 text-white/85 transition-colors hover:text-primary">
                Every feature <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link to="/docs" role="menuitem" onClick={close} className="text-white/50 transition-colors hover:text-white">
                Docs
              </Link>
              <Link to="/docs/api-reference" role="menuitem" onClick={close} className="text-white/50 transition-colors hover:text-white">
                API reference
              </Link>
              <Link to="/pricing" role="menuitem" onClick={close} className="text-white/50 transition-colors hover:text-white">
                Pricing
              </Link>
              <Link to="/status" role="menuitem" onClick={close} className="ml-auto inline-flex items-center gap-1.5 font-code text-[11px] text-white/45 transition-colors hover:text-white">
                Status
              </Link>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
