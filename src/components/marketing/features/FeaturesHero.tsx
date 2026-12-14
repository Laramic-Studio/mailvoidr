import { useEffect, useRef } from "react";
import { ArrowRight, Terminal } from "lucide-react";
import { FEATURES_HERO, FEATURES_LIST } from "@/content/marketing/features";
import { MagneticButton } from "@/components/marketing/landing/MagneticButton";
import { RevealText } from "@/components/marketing/landing/RevealText";
import { prefersReducedMotion } from "@/components/marketing/landing/useSmoothScroll";
import { FEATURE_ICONS } from "./featureIcons";

const COUNT = FEATURES_LIST.length;
const STEP = 360 / COUNT;

/**
 * Every product module on one ring, orbiting the workspace core.
 * Pure CSS 3D driven by a rAF loop: no WebGL, so it runs everywhere.
 * Scrolling tilts the ring up toward the reader and speeds it up.
 */
function ModuleOrbit() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ring = ringRef.current;
    const host = sectionRef.current;
    if (!ring || !host) return;
    const reduced = prefersReducedMotion();

    let angle = 18;
    let raf = 0;
    let last = performance.now();
    let visible = true;
    let lastScroll = window.scrollY;
    let boost = 0;

    function paint() {
      const h = host!.offsetHeight || 1;
      const p = Math.min(1, Math.max(0, window.scrollY / h));
      const tilt = -16 - p * 22;
      ring!.style.transform = `translateY(${p * -60}px) rotateX(${tilt}deg)`;
      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        // Facing: 1 at the front of the ring, -1 at the back.
        const a = angle + i * STEP;
        const facing = Math.cos((a * Math.PI) / 180);
        // Billboard: orbit around the core but always face the reader.
        card.style.transform = `rotateY(${a}deg) translateZ(var(--r)) rotateY(${-a}deg)`;
        const t = (facing + 1) / 2;
        card.style.opacity = String(0.12 + t * t * 0.88);
        card.style.filter = t < 0.5 ? `blur(${(0.5 - t) * 5}px)` : "none";
        card.dataset.front = facing > 0.92 ? "1" : "0";
      });
    }

    function tick(now: number) {
      const dt = Math.min(64, now - last);
      last = now;
      const y = window.scrollY;
      boost = Math.min(4, boost * 0.92 + Math.abs(y - lastScroll) * 0.01);
      lastScroll = y;
      angle -= dt * 0.006 * (1 + boost);
      paint();
      if (visible) raf = requestAnimationFrame(tick);
    }

    paint();
    if (reduced) return;

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(host);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={sectionRef} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute left-1/2 top-[80%] h-0 w-0 [perspective:1400px] md:top-[77%]">
        {/* the workspace core */}
        <div className="absolute left-1/2 top-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/25 blur-[90px]" />
        <div className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_30%,#d8ffec,hsl(var(--primary))_45%,#0b3d26_100%)] shadow-[0_0_80px_20px_hsl(var(--primary)/0.35)]" />

        <div ref={ringRef} className="absolute left-0 top-0 [transform-style:preserve-3d] [--r:clamp(230px,36vw,560px)]">
          {/* orbit path */}
          <div className="absolute left-1/2 top-1/2 h-[calc(var(--r)*2)] w-[calc(var(--r)*2)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/20 [transform:rotateX(90deg)]" />
          {FEATURES_LIST.map((f, i) => {
            const Icon = FEATURE_ICONS[f.icon];
            return (
              <div
                key={f.title}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className="group absolute -left-[88px] -top-[46px] flex h-[92px] w-[176px] flex-col justify-between rounded-2xl bg-[#0c0f0d]/90 p-3.5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.09)] transition-shadow duration-500 data-[front=1]:shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.55),0_0_40px_-6px_hsl(var(--primary)/0.5)]"
                style={{ transform: `rotateY(${18 + i * STEP}deg) translateZ(var(--r)) rotateY(${-(18 + i * STEP)}deg)` }}
              >
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary/12 text-primary">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <div>
                  <div className="text-[13px] font-medium text-white">{f.title}</div>
                  <div className="truncate font-code text-[10px] text-white/35">{f.docHref.replace("/docs/", "docs/")}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function FeaturesHero() {
  return (
    <section data-testid="features-hero" className="relative isolate h-[100svh] min-h-[760px] w-full overflow-hidden text-white">
      <ModuleOrbit />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[55%] bg-gradient-to-b from-black via-black/80 to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-black" />

      <div className="relative mx-auto flex max-w-[1400px] flex-col items-center px-5 pt-36 text-center md:px-10 md:pt-40">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.05] px-3 py-1 font-code text-[11px] uppercase tracking-[0.16em] text-white/55 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" /> {COUNT} modules · one workspace
        </span>
        <RevealText
          as="h1"
          onMount
          delay={0.1}
          className="mt-7 max-w-[15ch] font-sora text-[clamp(2.6rem,6.4vw,5.75rem)] font-medium leading-[0.98] tracking-[-0.05em]"
          text={FEATURES_HERO.title}
        />
        <p className="mt-6 max-w-[38rem] text-[16px] leading-relaxed text-white/55 md:text-[17px]">{FEATURES_HERO.subtitle}</p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <MagneticButton to="/register" testId="features-cta-primary">
            Start for free <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </MagneticButton>
          <MagneticButton to="/docs/quickstart" variant="ghost">
            <Terminal className="h-4 w-4" /> Read the quickstart
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
