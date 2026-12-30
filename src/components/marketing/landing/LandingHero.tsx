import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ArrowUpRight, Terminal } from "lucide-react";
import { HOME_HERO } from "@/content/marketing/home";
import { useHealth } from "@/hooks/useHealth";
import { MagneticButton } from "./MagneticButton";
import { RevealText } from "./RevealText";
import { isDesktopPointer, prefersReducedMotion } from "@/lib/motion-preference";
import { voidState } from "./voidState";

gsap.registerPlugin(ScrollTrigger);

const VoidScene = lazy(() => import("./VoidScene"));

function canRender3d() {
  if (typeof window === "undefined") return false;
  if (prefersReducedMotion() || !window.matchMedia("(min-width: 768px)").matches) return false;
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** CSS-only void for phones, reduced motion and browsers without WebGL. */
function StaticVoid() {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      <div className="absolute left-1/2 top-[38%] aspect-square w-[150vw] max-w-[900px] -translate-x-1/2 -translate-y-1/2 md:left-[68%] md:top-1/2">
        <div className="void-disk absolute inset-0 rounded-full" />
        <div className="absolute inset-[34%] rounded-full bg-black shadow-[0_0_60px_8px_hsl(var(--primary)/0.55),inset_0_0_30px_hsl(var(--primary)/0.4)]" />
      </div>
    </div>
  );
}

export function LandingHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const [use3d] = useState(canRender3d);
  const [active, setActive] = useState(true);
  const { data: apiHealthy, isLoading } = useHealth();

  // Pause the WebGL loop entirely while the hero is off screen.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !use3d) return;
    const io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [use3d]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-hero-fade]", {
        opacity: 0,
        y: 16,
        filter: "blur(8px)",
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.08,
        delay: 0.55,
        clearProps: "filter",
      });
      gsap.from(sceneRef.current, { opacity: 0, scale: 1.08, duration: 2.4, ease: "expo.out" });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=85%",
          scrub: 0.8,
          pin: isDesktopPointer(),
          onUpdate: (self) => {
            voidState.progress = self.progress;
          },
        },
      });
      tl.to(contentRef.current, { y: -90, opacity: 0, filter: "blur(10px)", ease: "power2.in" }, 0)
        .to(railRef.current, { opacity: 0, ease: "power1.in", duration: 0.25 }, 0)
        .to(sceneRef.current, { scale: 1.25, ease: "none" }, 0)
        .to(shadeRef.current, { opacity: 0.55, ease: "power1.in" }, 0.3);
    }, section);
    return () => {
      ctx.revert();
      voidState.progress = 0;
    };
  }, []);

  const statusLabel = isLoading ? "Checking API" : apiHealthy ? "API operational" : "API unreachable";

  return (
    <section
      ref={sectionRef}
      data-testid="landing-hero"
      className="relative isolate h-[100svh] min-h-[640px] w-full overflow-hidden bg-black text-white"
    >
      <div ref={sceneRef} className="absolute inset-0 -z-10 will-change-transform">
        {use3d ? (
          <Suspense fallback={<StaticVoid />}>
            <VoidScene active={active} />
          </Suspense>
        ) : (
          <StaticVoid />
        )}
      </div>

      {/* Legibility wash on the text side + fade into the next section */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(0,0,0,0.85)_0%,rgba(0,0,0,0.45)_38%,transparent_65%)] max-md:bg-[linear-gradient(180deg,rgba(0,0,0,0.2)_0%,rgba(0,0,0,0.75)_60%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-black" />
      <div ref={shadeRef} aria-hidden className="pointer-events-none absolute inset-0 z-20 bg-black opacity-0" />

      <div
        ref={contentRef}
        className="relative z-10 mx-auto flex h-full w-full max-w-[1400px] flex-col justify-end px-5 pb-16 pt-28 md:justify-center md:px-10 md:pb-0"
      >
        <Link
          to={HOME_HERO.eyebrow.href}
          data-hero-fade
          className="group mb-7 inline-flex w-fit items-center gap-2.5 rounded-full bg-white/[0.06] py-1 pl-1 pr-3 text-[12.5px] text-white/70 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] backdrop-blur-md transition-colors hover:bg-white/10 hover:text-white"
        >
          <span className="rounded-full bg-primary/15 px-2 py-0.5 font-code text-[10.5px] uppercase tracking-wider text-primary">
            {HOME_HERO.eyebrow.label}
          </span>
          {HOME_HERO.eyebrow.text}
          <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5" />
        </Link>

        <h1 className="max-w-[16ch] font-sora text-[clamp(2.75rem,7.4vw,6.75rem)] font-medium leading-[0.95] tracking-[-0.05em]">
          <RevealText as="span" onMount delay={0.15} className="block" text={HOME_HERO.title} />
          <RevealText
            as="span"
            onMount
            delay={0.32}
            className="block"
            wordClassName={() => "bg-gradient-to-br from-[#c8ffe3] via-[#6ef0b2] to-primary bg-clip-text text-transparent"}
            text={HOME_HERO.titleMuted}
          />
        </h1>

        <p data-hero-fade className="mt-7 max-w-[34rem] text-[16px] leading-relaxed text-white/60 md:text-[18px]">
          {HOME_HERO.subtitle}
        </p>

        <div data-hero-fade className="mt-9 flex flex-wrap items-center gap-3">
          <MagneticButton to="/register" testId="hero-cta-primary">
            Start sending free <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </MagneticButton>
          <MagneticButton to="/docs" variant="ghost" testId="hero-cta-docs">
            <Terminal className="h-4 w-4" /> Read the docs
          </MagneticButton>
        </div>

        <ul data-hero-fade className="mt-10 flex flex-wrap gap-x-6 gap-y-2 font-code text-[11.5px] text-white/45">
          {HOME_HERO.bullets.map((item) => (
            <li key={item} className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-primary" /> {item}
            </li>
          ))}
        </ul>
      </div>

      {/* Bottom rail: live API status + scroll cue */}
      <div ref={railRef} className="absolute inset-x-0 bottom-6 z-10 mx-auto hidden max-w-[1400px] items-center justify-between px-10 font-code text-[11px] uppercase tracking-[0.16em] text-white/40 md:flex">
        <Link to="/status" data-hero-fade className="group inline-flex items-center gap-2 transition-colors hover:text-white/80">
          <span className="relative flex h-1.5 w-1.5">
            {apiHealthy ? <span className="absolute inset-0 animate-ping rounded-full bg-primary/70" /> : null}
            <span className={`relative h-1.5 w-1.5 rounded-full ${apiHealthy ? "bg-primary" : isLoading ? "bg-white/40" : "bg-destructive"}`} />
          </span>
          {statusLabel}
          <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
        </Link>
        <div data-hero-fade className="flex items-center gap-3">
          Scroll to follow a send
          <span className="relative h-8 w-px overflow-hidden bg-white/15">
            <span className="scroll-cue absolute inset-x-0 top-0 h-3 bg-primary" />
          </span>
        </div>
      </div>
    </section>
  );
}
