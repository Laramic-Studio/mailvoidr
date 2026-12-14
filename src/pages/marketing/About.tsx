import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Bug, Check, FlaskConical, Globe, Send, Terminal } from "lucide-react";
import { Link } from "react-router-dom";
import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { FinalCta } from "@/components/marketing/landing/FinalCta";
import { MagneticButton } from "@/components/marketing/landing/MagneticButton";
import { PageHero, SpotlightCard } from "@/components/marketing/landing/PageHero";
import { Reveal, RevealText } from "@/components/marketing/landing/RevealText";
import { Statement } from "@/components/marketing/landing/Statement";
import { isDesktopPointer, prefersReducedMotion } from "@/components/marketing/landing/useSmoothScroll";
import { useScrollTriggerRefresh } from "@/components/marketing/landing/useScrollTriggerRefresh";
import { ABOUT_CTA, ABOUT_FOCUS, ABOUT_HERO, ABOUT_METRICS } from "@/content/marketing/about";

gsap.registerPlugin(ScrollTrigger);

// Shipped features only (ABOUT_HERO paragraph 3 plus the sandbox, see features.ts).
const SHIPPED = ["REST + SMTP sending", "Sandbox inbox", "Virtual inboxes", "Templates", "Teams", "Lifecycle webhooks"];

function ShippedCard() {
  return (
    <div className="relative overflow-hidden rounded-[28px] bg-[#0a0a0a]/90 p-7 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_60px_140px_-60px_rgba(62,207,142,0.4)] md:p-9">
      <div aria-hidden className="pointer-events-none absolute -top-24 right-0 h-56 w-72 rounded-full bg-primary/[0.12] blur-[90px]" />
      <div className="relative flex items-center justify-between font-code text-[10.5px] uppercase tracking-[0.16em]">
        <span className="text-white/40">What ships today</span>
        <span className="inline-flex items-center gap-1.5 text-primary">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" /> live
        </span>
      </div>
      <ul className="relative mt-6 space-y-2">
        {SHIPPED.map((item, i) => (
          <li
            key={item}
            className="jr-in flex items-center gap-3 rounded-xl bg-white/[0.03] px-4 py-3 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]"
            style={{ ["--d" as string]: `${500 + i * 110}ms` }}
          >
            <span className="jr-pop grid h-5 w-5 place-items-center rounded-full bg-primary/15 text-primary" style={{ ["--d" as string]: `${700 + i * 110}ms` }}>
              <Check className="h-3 w-3" />
            </span>
            <span className="text-[14.5px] text-white/85">{item}</span>
            <span className="ml-auto font-code text-[10.5px] text-white/30">shipped</span>
          </li>
        ))}
      </ul>
      <div className="relative mt-5 font-code text-[11px] text-white/35">Early, real, and expanding in the open.</div>
    </div>
  );
}

// The four tools the founding paragraph names, scattered, then merged.
const TOOLS = [
  { icon: Send, name: "A relay", sub: "SMTP credentials", from: { x: -340, y: -150, r: -14 } },
  { icon: FlaskConical, name: "A test inbox", sub: "separate login", from: { x: 330, y: -170, r: 12 } },
  { icon: Globe, name: "DNS scripts", sub: "copy, paste, hope", from: { x: -320, y: 170, r: 10 } },
  { icon: Bug, name: "A webhook debugger", sub: "different logs", from: { x: 350, y: 150, r: -10 } },
];

function Convergence() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const coreRef = useRef<HTMLDivElement>(null);
  const linesRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (prefersReducedMotion()) {
      // Show the merged state only.
      cardRefs.current.forEach((c) => c && (c.style.opacity = "0"));
      if (linesRef.current) linesRef.current.style.opacity = "0";
      return;
    }
    const desktop = isDesktopPointer();
    const k = Math.min(1, window.innerWidth / 1000);
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: desktop ? "top top" : "top 70%",
          end: desktop ? "+=140%" : "bottom 60%",
          scrub: 0.8,
          pin: desktop,
        },
      });
      cardRefs.current.forEach((card, i) => {
        const f = TOOLS[i].from;
        tl.fromTo(
          card,
          { x: f.x * k, y: f.y * (0.6 + 0.4 * k), rotate: f.r, opacity: 1, scale: 0.8 + 0.2 * k },
          { x: 0, y: 0, rotate: 0, opacity: 0, scale: 0.6, ease: "power2.in", duration: 1 },
          0,
        );
      });
      tl.fromTo(linesRef.current, { opacity: 1 }, { opacity: 0, duration: 0.6 }, 0.2);
      tl.fromTo(
        coreRef.current,
        { scale: 0.55, opacity: 0.25, filter: "blur(6px)" },
        { scale: 1, opacity: 1, filter: "blur(0px)", ease: "back.out(1.6)", duration: 0.6 },
        0.75,
      );
    }, section);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} data-testid="about-convergence" className="relative flex min-h-[100svh] items-center overflow-hidden px-5 py-24 text-white md:px-10">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.1] blur-[120px]" />
      <div className="relative mx-auto w-full max-w-[1400px]">
        <div className="text-center">
          <div className="font-code text-[11px] uppercase tracking-[0.18em] text-white/40">Why Mailvoidr exists</div>
          <RevealText
            as="h2"
            className="mx-auto mt-5 max-w-[18ch] font-sora text-[clamp(2rem,4.2vw,3.5rem)] font-medium leading-[1.02] tracking-[-0.045em]"
            text="Four tools, four logins, zero shared logs."
          />
        </div>

        <div className="relative mx-auto mt-10 h-[460px] max-w-[900px]">
          <svg ref={linesRef} aria-hidden viewBox="0 0 900 460" className="absolute inset-0 h-full w-full">
            {[
              [110, 80],
              [790, 60],
              [130, 400],
              [800, 380],
            ].map(([x, y], i) => (
              <line key={i} x1={x} y1={y} x2={450} y2={230} stroke="hsl(var(--primary))" strokeOpacity="0.25" strokeDasharray="4 6" />
            ))}
          </svg>

          {TOOLS.map((t, i) => (
            <div
              key={t.name}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className="absolute left-1/2 top-1/2 -ml-[110px] -mt-[42px] flex h-[84px] w-[220px] items-center gap-3 rounded-2xl bg-[#0d0d0d] px-4 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)]"
              style={{ transform: `translate(${t.from.x}px, ${t.from.y}px) rotate(${t.from.r}deg)` }}
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/[0.06] text-white/60">
                <t.icon className="h-4 w-4" />
              </span>
              <div>
                <div className="text-[14px] font-medium text-white/85">{t.name}</div>
                <div className="font-code text-[10.5px] text-white/35">{t.sub}</div>
              </div>
            </div>
          ))}

          <div ref={coreRef} className="absolute left-1/2 top-1/2 w-[min(420px,90%)] -translate-x-1/2 -translate-y-1/2">
            <div className="rounded-[24px] bg-[#0a0a0a] p-6 shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.45),0_0_80px_-10px_hsl(var(--primary)/0.5)]">
              <div className="flex items-center gap-2 font-code text-[10.5px] uppercase tracking-[0.16em] text-primary">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" /> One workspace
              </div>
              <div className="mt-3 font-sora text-[24px] font-medium tracking-[-0.03em]">Send · test · verify · trace</div>
              <div className="mt-4 grid grid-cols-4 gap-2">
                {TOOLS.map((t) => (
                  <span key={t.name} className="grid h-11 place-items-center rounded-xl bg-primary/10 text-primary">
                    <t.icon className="h-4 w-4" />
                  </span>
                ))}
              </div>
              <div className="mt-4 font-code text-[11px] text-white/40">one set of logs for all of it</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function About() {
  useScrollTriggerRefresh();
  const [origin, building, early] = ABOUT_HERO.paragraphs;

  return (
    <MarketingLayout immersive>
      <PageHero
        testId="about-hero"
        eyebrow="About"
        title={ABOUT_HERO.title}
        muted={ABOUT_HERO.titleMuted}
        subtitle={origin}
        visual={<ShippedCard />}
        actions={
          <>
            <MagneticButton to={ABOUT_CTA.primaryHref}>
              {ABOUT_CTA.primaryLabel} <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </MagneticButton>
            <MagneticButton to={ABOUT_CTA.contactHref} variant="ghost">
              {ABOUT_CTA.contactLabel}
            </MagneticButton>
          </>
        }
      />

      <Convergence />

      <Statement text={building} highlight={new Set(["one", "workspace", "signed", "webhooks."])} testId="about-statement" />

      <section className="relative px-5 pb-24 text-white md:px-10">
        <div className="mx-auto grid max-w-[1400px] gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ABOUT_METRICS.map(([value, label], i) => (
            <Reveal key={label} delay={i * 0.07}>
              <SpotlightCard className="h-full">
                <div className="font-sora text-[clamp(1.9rem,3vw,2.6rem)] font-medium leading-none tracking-[-0.04em] text-white">{value}</div>
                <div className="mt-3 font-code text-[11px] uppercase tracking-[0.14em] text-white/40">{label}</div>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="relative px-5 py-24 text-white md:px-10">
        <div className="mx-auto max-w-[1400px]">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-end">
            <RevealText
              as="h2"
              className="max-w-[14ch] font-sora text-[clamp(2rem,4.2vw,3.5rem)] font-medium leading-[1.02] tracking-[-0.045em]"
              text="What we focus on."
            />
            <p className="max-w-md text-[15.5px] leading-relaxed text-white/50 lg:ml-auto">{early}</p>
          </div>
          <div className="mt-14 grid gap-3 md:grid-cols-3">
            {ABOUT_FOCUS.map((item, i) => (
              <Reveal key={item.title} delay={i * 0.08}>
                <SpotlightCard className="h-full">
                  <div className="font-code text-[11px] text-primary">{String(i + 1).padStart(2, "0")}</div>
                  <h3 className="mt-5 font-sora text-[20px] font-medium tracking-[-0.02em]">{item.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-white/50">{item.body}</p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
          <p className="mt-10 text-[14px] text-white/45">
            Prefer to read first?{" "}
            <Link to={ABOUT_CTA.secondaryHref} className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline">
              <Terminal className="h-3.5 w-3.5" /> {ABOUT_CTA.secondaryLabel}
            </Link>
          </p>
        </div>
      </section>

      <FinalCta title={`${ABOUT_CTA.title}.`} body={ABOUT_CTA.body} testId="about-cta" />
    </MarketingLayout>
  );
}
