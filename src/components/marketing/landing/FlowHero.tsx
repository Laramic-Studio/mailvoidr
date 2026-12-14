import { forwardRef, useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUp, Check, Sparkles } from "lucide-react";
import { FLOW_HERO } from "@/content/marketing/home";
import { MarketingButton } from "@/components/marketing/MarketingButton";
import { cn } from "@/lib/utils";

const D = FLOW_HERO.diagram;
type Focus = (typeof D.agent.replies)[number]["focus"] | null;

/* ------------------------------------------------------------------ pieces */

function Chip({ children, tone = "green", flashRef }: { children: ReactNode; tone?: "green" | "muted" | "amber"; flashRef?: React.Ref<HTMLSpanElement> }) {
  return (
    <span
      ref={flashRef}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-1.5 py-px font-code text-[9px] uppercase tracking-[0.08em] transition-[background-color,box-shadow] duration-500",
        "data-[flash=true]:bg-primary/20 data-[flash=true]:shadow-[0_0_14px_hsl(var(--primary)/0.5)] data-[flash=true]:duration-100",
        tone === "green" && "border-primary/40 text-primary",
        tone === "muted" && "border-white/15 text-white/55",
        tone === "amber" && "border-amber-300/40 text-amber-200/90",
      )}
    >
      {children}
    </span>
  );
}

/** Muted surface, Supabase-like. Its border answers the flow passing along it (data-lit). */
const Card = forwardRef<HTMLDivElement, { children: ReactNode; className?: string; active?: boolean }>(function Card(
  { children, className, active },
  ref,
) {
  return (
    <div
      ref={ref}
      data-active={active || undefined}
      className={cn(
        "relative rounded-lg border border-[#2b2b2b] bg-[#161616] transition-[border-color,box-shadow] duration-700",
        "data-[lit=true]:border-primary/45 data-[lit=true]:shadow-[0_0_0_3px_hsl(var(--primary)/0.05),0_0_30px_-10px_hsl(var(--primary)/0.55)] data-[lit=true]:duration-200",
        "data-[active=true]:border-primary/40",
        className,
      )}
    >
      {children}
    </div>
  );
});

function CardHead({ title, chip }: { title: string; chip: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-t-lg border-b border-[#262626] bg-[#1a1a1a] px-3 py-2">
      <span className="truncate font-code text-[9.5px] uppercase tracking-[0.08em] text-white/85">{title}</span>
      {chip}
    </div>
  );
}

const hl = (on: boolean) =>
  cn("rounded-[3px] transition-[background-color,box-shadow] duration-500", on && "bg-primary/[0.1] shadow-[0_0_0_1px_hsl(var(--primary)/0.45)]");

/* ------------------------------------------------------------- geometry */

type Box = { x: number; y: number; w: number; h: number };
type Pt = [number, number];
type Lane = { d: string; len: number; marks: Record<"r" | "mid" | "c", [number, number]> };
type Geo = { w: number; h: number; lanes: [Lane, Lane] };

/** Polyline with rounded corners, as an SVG path. */
function rounded(pts: Pt[], r: number) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1];
    const [x, y] = pts[i];
    const [nx, ny] = pts[i + 1];
    const li = Math.hypot(x - px, y - py);
    const lo = Math.hypot(nx - x, ny - y);
    if (!li || !lo) continue;
    const ix = (x - px) / li, iy = (y - py) / li, ox = (nx - x) / lo, oy = (ny - y) / lo;
    if (Math.abs(ix - ox) < 1e-6 && Math.abs(iy - oy) < 1e-6) {
      d += ` L${x},${y}`;
      continue;
    }
    const rr = Math.min(r, li / 2, lo / 2);
    d += ` L${x - ix * rr},${y - iy * rr} Q${x},${y} ${x + ox * rr},${y + oy * rr}`;
  }
  const [lx, ly] = pts[pts.length - 1];
  return `${d} L${lx},${ly}`;
}

/** One lane: down the request card's edge, through a branch card's edge, into the chat card's edge. */
function lanePoints(R: Box, B: Box, C: Box, side: -1 | 1): Pt[] {
  const edge = (b: Box) => (side < 0 ? b.x + 0.5 : b.x + b.w - 0.5);
  const top = (b: Box) => b.y + 0.5;
  const bot = (b: Box) => b.y + b.h - 0.5;
  const cx = (b: Box) => b.x + b.w / 2;
  const m1 = (bot(R) + top(B)) / 2;
  const m2 = (bot(B) + top(C)) / 2;
  return [
    [cx(R), top(R)], [edge(R), top(R)], [edge(R), bot(R)], [cx(R), bot(R)],
    [cx(R), m1], [cx(B), m1],
    [cx(B), top(B)], [edge(B), top(B)], [edge(B), bot(B)], [cx(B), bot(B)],
    [cx(B), m2], [cx(C), m2],
    [cx(C), top(C)], [edge(C), top(C)], [edge(C), bot(C)], [cx(C), bot(C)],
  ];
}

/* ---------------------------------------------------------------- flow */

const SPACING = 400; // px between pulses
const TRAIL = 130; // length of a pulse's fading tail
const LAYERS = [
  { len: 130, width: 1.4, color: "hsl(var(--primary))", opacity: 0.28 },
  { len: 64, width: 1.7, color: "hsl(var(--primary))", opacity: 0.6 },
  { len: 18, width: 2.3, color: "#d4ffe8", opacity: 1 },
] as const;

/** Lub-dub: two quick surges per beat, slow drift between, like blood in a vein. */
function heartbeat(t: number) {
  const x = t % 1.2;
  return Math.exp(-((x / 0.085) ** 2)) + 0.55 * Math.exp(-(((x - 0.25) / 0.085) ** 2));
}

/* ---------------------------------------------------------------- chat */

type Msg = { role: "user" | "agent"; text: string; tool?: string };

function reply(q: string) {
  const s = q.toLowerCase();
  return D.agent.replies.find((r) => r.match.some((m) => s.includes(m))) ?? D.agent.fallback;
}

function Chat({ onFocus, cardRef }: { onFocus: (f: Focus) => void; cardRef: React.Ref<HTMLDivElement> }) {
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: "user", text: D.agent.ask },
    { role: "agent", text: D.agent.answer, tool: D.agent.tool },
  ]);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const [stream, setStream] = useState<Msg | null>(null);
  const [focused, setFocused] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const busy = thinking || stream !== null;

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  useEffect(() => {
    const el = list.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [msgs, stream, thinking]);

  const ask = useCallback(
    (raw: string) => {
      const q = raw.trim().slice(0, 140);
      if (!q || busy) return;
      setDraft("");
      setMsgs((m) => [...m, { role: "user", text: q }]);
      setThinking(true);
      const r = reply(q);
      timers.current.push(
        window.setTimeout(() => {
          setThinking(false);
          onFocus(r.focus);
          let i = 0;
          const tick = () => {
            i = Math.min(r.text.length, i + 2);
            setStream({ role: "agent", text: r.text.slice(0, i), tool: r.tool });
            if (i < r.text.length) timers.current.push(window.setTimeout(tick, 18));
            else {
              setStream(null);
              setMsgs((m) => [...m, { role: "agent", text: r.text, tool: r.tool }]);
            }
          };
          tick();
        }, 700),
      );
    },
    [busy, onFocus],
  );

  const submit = (e: FormEvent) => {
    e.preventDefault();
    ask(draft);
  };

  const shown = stream ? [...msgs, stream] : msgs;

  return (
    <Card ref={cardRef} active={focused}>
      <CardHead
        title={D.agent.title}
        chip={
          <Chip tone="amber">
            <Sparkles className="h-2.5 w-2.5" /> Coming soon
          </Chip>
        }
      />
      <div ref={list} aria-live="polite" className="h-[124px] space-y-2 overflow-y-auto px-3 py-2.5 [scrollbar-width:thin]">
        {shown.map((m, i) =>
          m.role === "user" ? (
            <p key={i} className="ml-auto w-fit max-w-[85%] rounded-md border border-white/[0.1] bg-white/[0.05] px-2.5 py-1 text-[11.5px] leading-snug text-white/85">
              {m.text}
            </p>
          ) : (
            <div key={i} className="max-w-[92%]">
              {m.tool ? (
                <p className="mb-1 font-code text-[9px] text-white/40">
                  <span className="text-primary">→</span> mailvoidr · {m.tool}
                </p>
              ) : null}
              <p className="w-fit rounded-md border border-primary/25 bg-primary/[0.07] px-2.5 py-1 text-[11.5px] leading-snug text-white/85">
                {m.text}
                {stream === m ? <span className="ml-0.5 inline-block h-3 w-[5px] translate-y-0.5 animate-pulse bg-primary/80" /> : null}
              </p>
            </div>
          ),
        )}
        {thinking ? (
          <p className="flex items-center gap-1 font-code text-[9px] text-white/40" aria-label="Thinking">
            <span className="text-primary">→</span> checking
            <span className="chat-dot" />
            <span className="chat-dot [animation-delay:0.15s]" />
            <span className="chat-dot [animation-delay:0.3s]" />
          </p>
        ) : null}
      </div>
      <div className="flex gap-1 overflow-x-auto px-3 pb-2 [scrollbar-width:none]">
        {D.agent.suggestions.map((s) => (
          <button
            key={s}
            type="button"
            disabled={busy}
            onClick={() => ask(s)}
            className="shrink-0 rounded-full border border-white/[0.1] px-2 py-0.5 text-[10.5px] text-white/55 transition-colors hover:border-primary/40 hover:text-white disabled:opacity-40"
          >
            {s}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="flex items-center gap-2 border-t border-[#262626] px-2.5 py-1.5">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          maxLength={140}
          aria-label="Ask the assistant about this email"
          placeholder={D.agent.placeholder}
          className="h-7 min-w-0 flex-1 bg-transparent font-code text-[10.5px] text-white/90 outline-none placeholder:uppercase placeholder:tracking-[0.08em] placeholder:text-white/30"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={busy || !draft.trim()}
          className="grid h-6 w-6 place-items-center rounded bg-primary/15 text-primary transition-colors hover:bg-primary/25 disabled:bg-white/[0.04] disabled:text-white/25"
        >
          <ArrowUp className="h-3 w-3" />
        </button>
      </form>
    </Card>
  );
}

/* ------------------------------------------------------------- diagram */

function Count({ to, run }: { to: number; run: number }) {
  const [v, setV] = useState(to);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce || run === 0) return;
    let raf = 0;
    const t0 = performance.now();
    const step = (n: number) => {
      const p = Math.min(1, (n - t0) / 650);
      setV(to * (1 - (1 - p) ** 3));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [run, to, reduce]);
  return <>{v.toFixed(1)}</>;
}

function FlowDiagram() {
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const rCard = useRef<HTMLDivElement>(null);
  const sCard = useRef<HTMLDivElement>(null);
  const vCard = useRef<HTMLDivElement>(null);
  const cCard = useRef<HTMLDivElement>(null);
  const chip = useRef<HTMLSpanElement>(null);
  const meter = useRef<SVGPathElement>(null);
  const strokes = useRef<(SVGPathElement | null)[]>([]);
  const glows = useRef<(SVGPathElement | null)[]>([]);

  const [geo, setGeo] = useState<Geo | null>(null);
  const [liveStep, setLiveStep] = useState(3);
  const [sandboxRun, setSandboxRun] = useState(0);
  const [focus, setFocusState] = useState<Focus>(null);
  const focusTimer = useRef<number | undefined>(undefined);
  const stepTimers = useRef<number[]>([]);

  const setFocus = useCallback((f: Focus) => {
    window.clearTimeout(focusTimer.current);
    setFocusState(f);
    if (f) focusTimer.current = window.setTimeout(() => setFocusState(null), 3600);
  }, []);

  // Measure the cards and lay the two lanes over them.
  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => {
      const cards = [rCard.current, sCard.current, vCard.current, cCard.current];
      if (cards.some((c) => !c) || !meter.current || typeof meter.current.getTotalLength !== "function") return;
      const o = el.getBoundingClientRect();
      const [R, S, V, C] = cards.map((c) => {
        const b = c!.getBoundingClientRect();
        return { x: b.left - o.left, y: b.top - o.top, w: b.width, h: b.height };
      });
      const length = (pts: Pt[]) => {
        meter.current!.setAttribute("d", rounded(pts, 8));
        return meter.current!.getTotalLength();
      };
      const lane = (B: Box, side: -1 | 1): Lane => {
        const pts = lanePoints(R, B, C, side);
        const at = (i: number) => length(pts.slice(0, i + 1));
        return {
          d: rounded(pts, 8),
          len: at(pts.length - 1),
          marks: { r: [0, at(3)], mid: [at(6), at(9)], c: [at(12), at(15)] },
        };
      };
      setGeo({ w: o.width, h: o.height, lanes: [lane(S, -1), lane(V, 1)] });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    void document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  // The pulse: one clock, both lanes in step, cards answer as it passes.
  useEffect(() => {
    if (!geo || reduce) return;
    let raf = 0;
    let running = true;
    let last = performance.now();
    let P = -TRAIL; // distance travelled by the lead pulse's tail
    const start = performance.now();
    const passed = (a: number, p: number) => (p + TRAIL >= a ? Math.floor((p + TRAIL - a) / SPACING) + 1 : 0);
    // Pause while off screen; resume without starting a second loop.
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) {
        running = true;
        last = performance.now();
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(frame);
      } else if (!e.isIntersecting) {
        running = false;
      }
    });
    io.observe(wrap.current!);

    const light = (el: HTMLElement | null, on: boolean) => {
      if (el && (el.dataset.lit === "true") !== on) el.dataset.lit = String(on);
    };
    const near = (a: number, b: number, p: number) => {
      for (let n = 0; ; n++) {
        const f = p + TRAIL - n * SPACING;
        if (f < a) return false;
        if (f <= b + TRAIL * 0.7) return true;
      }
    };

    const frame = (now: number) => {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const beat = heartbeat((now - start) / 1000);
      const prev = P;
      P += dt * 88 * (0.32 + 2.2 * beat);

      for (const lane of [0, 1] as const) {
        LAYERS.forEach((l, k) => {
          const s = strokes.current[lane * LAYERS.length + k];
          if (s) s.style.strokeDashoffset = String(-(((P + TRAIL - l.len) % SPACING) + SPACING) % SPACING);
        });
        const g = glows.current[lane];
        if (g) {
          g.style.strokeDashoffset = String(-(((P + TRAIL - 70) % SPACING) + SPACING) % SPACING);
          g.style.opacity = String(0.12 + 0.45 * Math.min(1, beat));
        }
      }

      const [left, right] = geo.lanes;
      light(rCard.current, near(...left.marks.r, P));
      light(sCard.current, near(...left.marks.mid, P));
      light(vCard.current, near(...right.marks.mid, P));
      light(cCard.current, near(...left.marks.c, P));

      if (passed(0, P) > passed(0, prev) && chip.current) {
        chip.current.dataset.flash = "true";
        window.setTimeout(() => chip.current && (chip.current.dataset.flash = "false"), 180);
      }
      if (passed(left.marks.mid[0], P) > passed(left.marks.mid[0], prev)) setSandboxRun((n) => n + 1);
      if (passed(right.marks.mid[0], P) > passed(right.marks.mid[0], prev)) {
        stepTimers.current.forEach((t) => window.clearTimeout(t));
        setLiveStep(0);
        stepTimers.current = [1, 2, 3].map((s) => window.setTimeout(() => setLiveStep(s), s * 330));
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      stepTimers.current.forEach((t) => window.clearTimeout(t));
    };
  }, [geo, reduce]);

  useEffect(() => () => window.clearTimeout(focusTimer.current), []);

  const enter = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, filter: "blur(6px)" },
          animate: { opacity: 1, filter: "blur(0px)" },
          transition: { delay: 0.3 + i * 0.18, duration: 0.8, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <div ref={wrap} className="relative mx-auto w-full max-w-[470px]">
      <p className="sr-only">{D.label}</p>

      {/* lanes: faint veins, then the pulse on top of the card borders */}
      <svg aria-hidden className="pointer-events-none absolute inset-0 z-10 overflow-visible" width={geo?.w ?? 0} height={geo?.h ?? 0}>
        <defs>
          <filter id="flow-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>
        <path ref={meter} d="" fill="none" stroke="none" />
        {geo?.lanes.map((lane, i) => (
          <g key={i}>
            <path d={lane.d} fill="none" stroke="rgba(255,255,255,0.13)" strokeWidth={1} />
            {!reduce ? (
              <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2, duration: 0.8 }}>
                <path
                  ref={(n) => { glows.current[i] = n; }}
                  d={lane.d}
                  fill="none"
                  stroke="hsl(var(--primary))"
                  strokeWidth={6}
                  strokeLinecap="round"
                  strokeDasharray={`70 ${SPACING - 70}`}
                  filter="url(#flow-glow)"
                />
                {LAYERS.map((l, k) => (
                  <path
                    key={k}
                    ref={(n) => { strokes.current[i * LAYERS.length + k] = n; }}
                    d={lane.d}
                    fill="none"
                    stroke={l.color}
                    strokeOpacity={l.opacity}
                    strokeWidth={l.width}
                    strokeLinecap="round"
                    strokeDasharray={`${l.len} ${SPACING - l.len}`}
                    strokeDashoffset={SPACING}
                  />
                ))}
              </motion.g>
            ) : null}
          </g>
        ))}
      </svg>

      {/* 1. the send */}
      <motion.div {...enter(0)} className="mx-auto w-[84%]">
        <Card ref={rCard}>
          <CardHead title={D.request.title} chip={<Chip flashRef={chip}>{D.request.status}</Chip>} />
          <dl className={cn("px-3 py-2", hl(focus === "request"))}>
            {D.request.rows.map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-3 py-[3px] font-code text-[9.5px] uppercase tracking-[0.06em]">
                <dt className="text-white/75">{k}</dt>
                <dd className="truncate text-right normal-case tracking-normal text-white/45">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </motion.div>

      {/* 2. test key / live key */}
      <div className="mt-11 grid grid-cols-2 gap-3">
        <motion.div {...enter(1)}>
          <Card ref={sCard} className="h-full">
            <CardHead title={D.sandbox.title} chip={<Chip tone="muted">{D.sandbox.key}</Chip>} />
            <div className={cn("mx-2 mt-2 px-1.5 py-1", hl(focus === "score" || focus === "sandbox"))}>
              <p className="font-code text-[9px] uppercase tracking-[0.08em] text-white/45">Spam score</p>
              <p className="mt-0.5 font-sora text-[22px] font-medium leading-none tracking-[-0.04em] text-white">
                <Count to={D.sandbox.score} run={sandboxRun} />
                <span className="ml-1 text-[11px] tracking-normal text-white/40">/ 10 · pass</span>
              </p>
            </div>
            <dl className={cn("mx-2 my-1 px-1.5 py-1", hl(focus === "checks" || focus === "sandbox"))}>
              {D.sandbox.rows.map(([k, v], i) => (
                <div key={k} className="flex items-center justify-between gap-2 py-[3px] font-code text-[9.5px] uppercase tracking-[0.06em]">
                  <dt className="text-white/75">{k}</dt>
                  <motion.dd
                    key={`${k}-${sandboxRun}`}
                    initial={reduce || sandboxRun === 0 ? false : { opacity: 0, x: 4 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 + i * 0.12, duration: 0.35 }}
                    className="truncate text-primary"
                  >
                    <Check className="mr-0.5 inline h-2.5 w-2.5 -translate-y-px" />
                    {v}
                  </motion.dd>
                </div>
              ))}
            </dl>
            <p className="border-t border-[#262626] px-3 py-2 text-[10.5px] leading-snug text-white/45">{D.sandbox.note}</p>
          </Card>
        </motion.div>

        <motion.div {...enter(2)}>
          <Card ref={vCard} className="h-full">
            <CardHead title={D.live.title} chip={<Chip>{D.live.key}</Chip>} />
            <ol className="px-3 py-2.5">
              {D.live.timeline.map(([time, event, detail], i) => {
                const on = i <= liveStep;
                const now = i === liveStep && liveStep < 3;
                const target = (focus === "delivered" && event === "Delivered") || (focus === "opened" && event === "Opened");
                return (
                  <li key={event} className={cn("relative grid grid-cols-[46px_1fr] gap-1.5 pb-2 pl-3 font-code text-[9.5px] last:pb-0", hl(target))}>
                    <span
                      aria-hidden
                      className={cn(
                        "absolute left-0 top-[3px] h-[7px] w-[7px] rounded-full transition-colors duration-300",
                        on ? "bg-primary" : "border border-white/30",
                        now && "shadow-[0_0_0_3px_hsl(var(--primary)/0.2)]",
                      )}
                    />
                    {i < D.live.timeline.length - 1 ? (
                      <span aria-hidden className={cn("absolute left-[3px] top-[12px] h-[calc(100%-9px)] w-px transition-colors duration-300", i < liveStep ? "bg-primary/50" : "bg-white/15")} />
                    ) : null}
                    <span className={cn("transition-colors duration-300", on ? "text-white/45" : "text-white/20")}>{time}</span>
                    <span className={cn("uppercase tracking-[0.06em] transition-colors duration-300", on ? "text-white/85" : "text-white/30")}>
                      {event}
                      {detail ? <span className={cn("ml-1 normal-case tracking-normal", on ? "text-primary" : "text-white/25")}>{detail}</span> : null}
                    </span>
                  </li>
                );
              })}
            </ol>
            <p className={cn("border-t border-[#262626] px-3 py-2 font-code text-[9.5px] text-white/45", focus === "webhook" && "bg-primary/[0.08] text-white/70")}>
              webhook <span className="text-white/85">{D.live.webhook}</span>{" "}
              <span className={cn("transition-colors", liveStep >= 2 ? "text-primary" : "text-white/25")}>200</span>
            </p>
          </Card>
        </motion.div>
      </div>

      {/* 3. the assistant */}
      <motion.div {...enter(3)} className="mx-auto mt-11 w-[84%]">
        <Chat onFocus={setFocus} cardRef={cCard} />
      </motion.div>
    </div>
  );
}

/* ----------------------------------------------------------------- hero */

export function FlowHero() {
  const reduce = useReducedMotion();
  const fade = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { delay: 0.1 + i * 0.08, duration: 0.8, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <section data-testid="landing-hero" className="relative isolate overflow-hidden bg-black text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-full bg-[radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_70%_50%,#000_30%,transparent_72%)] lg:w-[60%]"
      />

      <div className="mx-auto grid min-h-[100svh] w-full max-w-[1400px] items-center gap-14 px-5 pb-20 pt-32 md:px-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12 lg:pb-16 lg:pt-28">
        <div className="max-w-[620px]">
          <motion.p {...fade(0)} className="font-code text-[12.5px] uppercase tracking-[0.14em] text-primary">
            {FLOW_HERO.eyebrow}
          </motion.p>
          <motion.h1 {...fade(1)} className="mt-6 font-sora text-[clamp(2.5rem,5.2vw,4.25rem)] font-medium leading-[1.04] tracking-[-0.045em]">
            {FLOW_HERO.title}
          </motion.h1>
          <motion.p {...fade(2)} className="mt-6 max-w-[34rem] text-[16px] leading-relaxed text-white/60 md:text-[17px]">
            {FLOW_HERO.subtitle}
          </motion.p>
          <motion.div {...fade(3)} className="mt-9 flex flex-wrap items-center gap-2.5">
            <MarketingButton to="/register" data-testid="hero-cta-primary">
              {FLOW_HERO.primaryCta}
            </MarketingButton>
            <MarketingButton to="/docs" variant="secondary" data-testid="hero-cta-docs">
              {FLOW_HERO.secondaryCta}
            </MarketingButton>
          </motion.div>
          <motion.p {...fade(4)} className="mt-4 text-[13px] text-primary/80">
            {FLOW_HERO.note}
          </motion.p>
        </div>

        <FlowDiagram />
      </div>
    </section>
  );
}
