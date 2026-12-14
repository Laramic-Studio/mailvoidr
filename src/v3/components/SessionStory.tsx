import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useMotionTemplate, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { cn } from "@/lib/utils";
import { Mark, Postmark } from "./ui";

/* Where each line of the conversation starts, in section scroll progress. */
const STARTS = [0, 0.13, 0.4, 0.66, 0.88];

const C = { paper: "#f1f5f2", fold: "#e6ece8", inside: "#b4c3ba", shade: "#dbe3de" };

function useRange(p: MotionValue<number>, input: number[], output: number[]) {
  return useTransform(p, input, output, { clamp: true });
}

/** The email being written, then folded in half and posted. 440 x 524 open. */
function Letter({ p }: { p: MotionValue<number> }) {
  const y = useRange(p, [0, 0.24, 0.34, 0.4, 0.47], [0, 0, -318, -318, -62]);
  const tilt = useRange(p, [0, 0.16, 0.26], [-5, -2, 0]);
  const fold = useRange(p, [0.25, 0.335], [0, -180]);
  const write = (i: number) => [0.1 + i * 0.018, 0.14 + i * 0.018];
  const line = (i: number) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return useRange(p, write(i), [0, 1]);
  };
  const l = [line(0), line(1), line(2), line(3), line(4), line(5)];
  const hint = useRange(p, [0.08, 0.12], [1, 0]);
  const transform = useMotionTemplate`translate3d(0, ${y}px, 3px) rotateZ(${tilt}deg)`;
  const topT = useMotionTemplate`rotateX(${fold}deg)`;
  return (
    <motion.div className="p3d absolute left-1/2 top-1/2 -ml-[220px] h-[262px] w-[440px]" style={{ transform }}>
      {/* lower half */}
      <div className="absolute inset-0 rounded-b-[4px] px-10 pt-2 text-ink" style={{ background: C.paper }}>
        <motion.p style={{ opacity: l[3] }} className="text-[15px] leading-[1.6]">
          Your workspace is ready. Create your first project and invite whoever is building it with you.
        </motion.p>
        <motion.div style={{ opacity: l[4] }} className="mt-5 inline-flex h-11 items-center rounded-lg bg-ink px-5 text-[14px] font-semibold text-fog">
          Open Acme
        </motion.div>
        <motion.p style={{ opacity: l[5] }} className="mt-6 text-[13px] text-ink/60">
          You're getting this because you signed up at acme.dev
        </motion.p>
      </div>
      {/* upper half folds forward over the lower one */}
      <motion.div className="p3d absolute inset-x-0 bottom-full h-[262px] origin-bottom" style={{ transform: topT }}>
        <div className="noback absolute inset-0 overflow-hidden rounded-t-[4px] px-10 pt-9 text-ink" style={{ background: C.paper }}>
          <div className="airmail absolute inset-x-0 top-0 h-[10px]" />
          <motion.div style={{ opacity: l[0] }} className="flex items-center justify-between text-[13px] text-ink/60">
            <span>hello@acme.dev</span>
            <span>to riya@example.com</span>
          </motion.div>
          <motion.div style={{ opacity: l[1] }} className="mt-12 text-[42px] font-[600] leading-[1] tracking-[-0.04em]">
            Hey Riya,
            <br />
            you're in
          </motion.div>
          <motion.div style={{ opacity: l[2] }} className="mt-5 h-px w-full bg-ink/15" />
          <motion.div style={{ opacity: hint }} className="absolute inset-x-10 top-24 text-[42px] font-[600] tracking-[-0.04em] text-ink/25">
            <span className="caret" />
          </motion.div>
        </div>
        <div className="noback absolute inset-0 rounded-b-[4px]" style={{ background: C.fold, transform: "rotateX(180deg) translateZ(1px)" }} />
      </motion.div>
    </motion.div>
  );
}

function AuthStamp({ p, at, label, sub, tone }: { p: MotionValue<number>; at: number; label: string; sub: string; tone: string }) {
  const s = useRange(p, [at, at + 0.025], [1.7, 1]);
  const o = useRange(p, [at, at + 0.012], [0, 1]);
  return (
    <motion.div style={{ scale: s, opacity: o, background: tone }} className="perf relative flex h-[88px] w-[70px] flex-col items-center justify-between px-1 py-3 text-ink">
      <Mark className="h-6 w-6" />
      <div className="text-center">
        <div className="text-[13px] font-bold leading-none">{label}</div>
        <div className="mt-1 text-[10px] leading-none opacity-70">{sub}</div>
      </div>
    </motion.div>
  );
}

function EnvelopeBody({ p, children }: { p: MotionValue<number>; children: ReactNode }) {
  const enter = useRange(p, [0.29, 0.39], [720, 60]);
  const flap = useRange(p, [0.465, 0.53], [180, 0]);
  const flapZ = useRange(p, [0.465, 0.48, 0.53], [0.5, 6, 8]);
  const t = useMotionTemplate`translate3d(0, ${enter}px, 0)`;
  const flapT = useMotionTemplate`translateZ(${flapZ}px) rotateX(${flap}deg)`;
  const mark = useRange(p, [0.465, 0.53], [0, 1]);
  const pm = useRange(p, [0.925, 0.95], [0, 1]);
  const pmS = useRange(p, [0.925, 0.95], [1.8, 1]);
  return (
    <motion.div className="p3d absolute left-1/2 top-1/2 -ml-[250px] -mt-[161px] h-[322px] w-[500px]" style={{ transform: t }}>
      <div className="absolute inset-0 rounded-[8px]" style={{ background: C.inside }} />
      {/* pocket: the same three folds as the logo */}
      <svg viewBox="0 0 500 322" className="absolute inset-0" style={{ transform: "translateZ(6px)" }} aria-hidden>
        <path d="M0 8Q0 0 8 6L238 168Q250 176 262 168L492 6Q500 0 500 8V314Q500 322 492 322H8Q0 322 0 314Z" fill={C.shade} />
        <path d="M4 318 232 150Q250 138 268 150L496 318Q494 322 490 322H10Q6 322 4 318Z" fill={C.paper} />
        <path d="M4 318 232 150Q250 138 268 150L496 318" fill="none" stroke="#0c1410" strokeOpacity=".12" strokeWidth="1.5" />
      </svg>
      <motion.div className="p3d absolute inset-x-0 top-0 h-[200px] origin-top" style={{ transform: flapT }}>
        <svg viewBox="0 0 500 200" className="absolute inset-0" aria-hidden>
          <path d="M8 0H492Q500 0 496 6L272 184Q250 200 228 184L4 6Q0 0 8 0Z" fill={C.fold} />
          <path d="M4 6 228 184Q250 200 272 184L496 6" fill="none" stroke="#0c1410" strokeOpacity=".16" strokeWidth="1.5" />
        </svg>
        <motion.div style={{ opacity: mark }} className="absolute left-1/2 top-[128px] -ml-8 grid h-16 w-16 place-items-center rounded-full bg-mint text-ink">
          <Mark className="h-7 w-7" />
        </motion.div>
      </motion.div>
      {/* address side */}
      <div className="airmail noback absolute inset-0 rounded-[8px] p-[12px]" style={{ transform: "rotateY(180deg) translateZ(10px)", backgroundColor: C.paper }}>
        <div className="relative h-full w-full rounded-[2px] p-5 text-ink" style={{ background: C.paper }}>
          <div className="text-[13px] leading-[1.45]">
            <div className="font-semibold">Acme</div>
            hello@acme.dev
          </div>
          <div className="absolute bottom-10 left-[150px] text-[22px] font-[560] leading-[1.35] tracking-[-0.02em]">
            Riya Mehta
            <div className="text-[17px] font-normal tracking-normal text-ink/70">riya@gmail.com</div>
          </div>
          <div className="absolute right-4 top-4 flex gap-1.5">
            <AuthStamp p={p} at={0.765} label="Owner" sub="TXT" tone="#a9efcd" />
            <AuthStamp p={p} at={0.8} label="DKIM" sub="CNAME" tone="#3ecf8e" />
            <AuthStamp p={p} at={0.835} label="SPF" sub="TXT" tone="#ff8f69" />
          </div>
          <motion.div style={{ opacity: pm, scale: pmS, rotate: -11 }} className="absolute left-[120px] top-[34px] text-ink/80">
            <Postmark top="Sent from acme.dev" mid="Delivered" bottom="09 41" className="w-[270px]" />
          </motion.div>
        </div>
      </div>
      {children}
    </motion.div>
  );
}

function Tray({ p }: { p: MotionValue<number> }) {
  const y = useRange(p, [0.47, 0.545, 0.665, 0.73], [420, 0, 0, 520]);
  const t = useMotionTemplate`translate3d(0, ${y}px, 40px)`;
  const slipY = useRange(p, [0.565, 0.61], [60, 0]);
  const slipO = useRange(p, [0.565, 0.585], [0, 1]);
  return (
    <motion.div className="p3d absolute left-1/2 top-1/2 -ml-[290px] mt-[130px] h-[176px] w-[580px]" style={{ transform: t }}>
      <div className="absolute inset-0 rounded-[14px] bg-[#1c221f]" />
      <div className="absolute inset-x-0 top-0 h-3 rounded-t-[14px] bg-[#2b3530]" />
      <div className="absolute left-6 top-9 rounded-[6px] bg-signal px-3 py-2 text-[17px] font-semibold text-ink">Sandbox</div>
      <div className="absolute left-6 top-[92px] w-[230px] text-[14px] leading-snug text-ash">Test keys stop here. Nothing in this tray can reach a real inbox.</div>
      <motion.div style={{ y: slipY, opacity: slipO, rotate: 3 }} className="absolute -top-16 right-5 w-[236px] rounded-[4px] bg-fog p-5 text-ink">
        <div className="text-[15px] font-semibold">Check report</div>
        <dl className="mt-3 space-y-2 text-[14px]">
          {[
            ["Spam score", "0.4"],
            ["HTML support", "98%"],
            ["HTML issues", "1"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between">
              <dt className="text-ink/65">{k}</dt>
              <dd className="font-semibold tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      </motion.div>
    </motion.div>
  );
}

function Stage({ p }: { p: MotionValue<number> }) {
  const host = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = host.current!;
    const ro = new ResizeObserver(() => setScale(Math.min(1.16, el.clientWidth / 660, el.clientHeight / 680)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const gy = useRange(p, [0.5, 0.56, 0.67, 0.75], [0, 34, 34, -60]);
  const flip = useRange(p, [0.67, 0.76], [0, 180]);
  const tiltZ = useRange(p, [0.76, 0.9, 0.96], [0, 0, 4]);
  const grow = useRange(p, [0.67, 0.78], [1, 1.1]);
  const t = useMotionTemplate`translate3d(0, ${gy}px, 0) rotateZ(${tiltZ}deg) rotateY(${flip}deg) scale(${grow})`;
  const bg = useTransform(p, [0.9, 0.95], ["#0f3527", "#3ecf8e"]);
  return (
    <motion.div ref={host} aria-hidden style={{ backgroundColor: bg }} className="relative h-full w-full overflow-hidden">
      <div className="absolute left-1/2 top-1/2 h-0 w-0" style={{ transform: `scale(${scale})` }}>
        <div className="absolute -left-[320px] -top-[340px] h-[680px] w-[640px]" style={{ perspective: 1700 }}>
          <div className="p3d absolute inset-0">
            <motion.div className="p3d absolute inset-0" style={{ transform: t }}>
              <EnvelopeBody p={p}>{null}</EnvelopeBody>
              <Letter p={p} />
            </motion.div>
            <Tray p={p} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function Call({ name, result }: { name: string; result: string }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[13px]">
      <code className="text-mint">{name}</code>
      <span className="text-[14px] text-ash">{result}</span>
    </div>
  );
}

const LINES: { who: "You" | "Agent"; text: string; detail?: ReactNode }[] = [
  { who: "You", text: "Send a welcome email when someone signs up" },
  {
    who: "Agent",
    text: "Written, and hooked into your signup route",
    detail: (
      <div className="space-y-1 text-[13px]">
        <code className="block text-ash">
          emails/welcome.html <span className="text-mint">+31</span>
        </code>
        <code className="block text-ash">
          app/api/signup/route.ts <span className="text-mint">+14</span>
        </code>
      </div>
    ),
  },
  {
    who: "Agent",
    text: "Tested it in your sandbox first",
    detail: (
      <div className="space-y-1">
        <Call name="send_test_email" result="captured" />
        <Call name="read_sandbox" result="spam score 0.4, one HTML issue" />
      </div>
    ),
  },
  {
    who: "Agent",
    text: "Your domain checks out, so it's ready",
    detail: <Call name="check_domain" result="ownership, DKIM and SPF verified" />,
  },
  {
    who: "You",
    text: "Ship it",
    detail: (
      <div className="space-y-1">
        <Call name="send_email" result="202, queued" />
        <Call name="get_send" result="delivered to riya@gmail.com" />
      </div>
    ),
  },
];

export function SessionStory() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  const [step, setStep] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    let s = 0;
    STARTS.forEach((at, i) => v >= at && (s = i));
    setStep(s);
  });

  function go(i: number) {
    const el = ref.current!;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const at = i === 4 ? 0.97 : (STARTS[i] + (STARTS[i + 1] ?? 1)) / 2;
    window.scrollTo({ top: top + (el.offsetHeight - window.innerHeight) * at, behavior: "smooth" });
  }

  return (
    <section ref={ref} id="how" className="relative h-[620vh] bg-night">
      <div className="sticky top-0 flex h-[100svh] flex-col-reverse overflow-hidden lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]">
        <div className="flex shrink-0 flex-col justify-center px-5 pb-8 pt-6 md:px-10 lg:h-full lg:pb-0 lg:pt-16" style={{ paddingLeft: "max(20px, calc((100vw - 1440px) / 2 + 40px))" }}>
          <h2 className="text-[16px] text-ash">What happens after you hit enter</h2>
          <ol className="mt-6 min-h-[168px] lg:mt-10">
            {LINES.map((l, i) => {
              const on = i === step;
              return (
                <li key={l.text} className={cn(!on && "max-lg:hidden")}>
                  <button
                    type="button"
                    aria-current={on ? "step" : undefined}
                    onClick={() => go(i)}
                    className={cn(
                      "block w-full max-w-[17ch] text-left text-[clamp(1.75rem,2.9vw,3rem)] font-[540] leading-[1.08] tracking-[-0.035em] transition-colors duration-500",
                      on ? "text-fog" : i < step ? "text-[#46514b] hover:text-ash" : "text-[#29312d] hover:text-ash",
                    )}
                  >
                    {l.text}
                  </button>
                  <div className={cn("grid transition-[grid-template-rows,opacity] duration-500", on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                    <div className="overflow-hidden">
                      <div className="pb-2 pt-3">
                        <div className="mb-2 text-[14px] text-dim">{l.who === "You" ? "You" : "Your agent"}</div>
                        {l.detail}
                      </div>
                    </div>
                  </div>
                  <div className="h-3 lg:h-5" />
                </li>
              );
            })}
          </ol>
        </div>
        <div className="min-h-0 flex-1 pt-16 lg:h-full lg:pt-0">
          <Stage p={p} />
        </div>
      </div>
    </section>
  );
}
