import { useRef } from "react";
import { ArrowRight, Gauge, Headphones, Layers, Layers3 } from "lucide-react";
import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { FinalCta } from "@/components/marketing/landing/FinalCta";
import { MagneticButton } from "@/components/marketing/landing/MagneticButton";
import { PageHero, SpotlightCard } from "@/components/marketing/landing/PageHero";
import { Reveal, RevealText } from "@/components/marketing/landing/RevealText";
import { useInView } from "@/components/marketing/landing/useInView";
import { useScrollTriggerRefresh } from "@/components/marketing/landing/useScrollTriggerRefresh";
import { cn } from "@/lib/utils";
import { PRICING_TIERS } from "@/content/marketing/pricing";

const ENTERPRISE = [
  { icon: Gauge, title: "Volume pricing", desc: "Custom pricing above 1M emails a month, with send limits of 2,000 a minute." },
  { icon: Layers, title: "Everything in Scale", desc: "Unlimited domains, inboxes, and team members, plus templates, webhooks, and analytics." },
  { icon: Headphones, title: "Hands-on onboarding", desc: "We help you set up your domains, DNS, and first integration." },
];

const STEPS = [
  { title: "Tell us your volume", body: "Share your monthly volume and what you send. We come back with a custom price." },
  { title: "Domains and DNS, together", body: "We walk through verifying your sending domains and DNS records with you." },
  { title: "Your first integration", body: "We help you wire up the API or SMTP relay and get your first production send out." },
];

// Per-minute send limits, from the plan features (e.g. "60 sends / minute").
const RATES = PRICING_TIERS.map((t) => {
  const line = t.features.find((f) => f.includes("sends / minute")) ?? "";
  return { name: t.name, slug: t.slug, rate: Number(line.replace(/[^\d]/g, "")) || 0 };
});
const MAX_RATE = Math.max(...RATES.map((r) => r.rate));

function ThroughputGauge() {
  const ref = useRef<HTMLDivElement>(null);
  const on = useInView(ref, { threshold: 0.3 });
  const ticks = Array.from({ length: 41 }, (_, i) => i);

  return (
    <div ref={ref} className="relative overflow-hidden rounded-[28px] bg-[#0a0a0a]/90 p-7 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_60px_140px_-60px_rgba(62,207,142,0.45)] md:p-9">
      <div aria-hidden className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[80%] -translate-x-1/2 rounded-full bg-primary/[0.14] blur-[90px]" />

      <div className="relative mx-auto aspect-[2/1.08] w-full max-w-[460px]">
        <svg viewBox="0 0 200 108" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
          <defs>
            <linearGradient id="gauge-grad" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="hsl(var(--primary))" stopOpacity="0.25" />
              <stop offset="1" stopColor="#b8ffdc" />
            </linearGradient>
          </defs>
          {ticks.map((i) => {
            const a = Math.PI - (i / 40) * Math.PI;
            const long = i % 5 === 0;
            const r1 = long ? 78 : 82;
            const lit = on && i <= 40;
            return (
              <line
                key={i}
                x1={100 + Math.cos(a) * r1}
                y1={100 - Math.sin(a) * r1}
                x2={100 + Math.cos(a) * 88}
                y2={100 - Math.sin(a) * 88}
                stroke={lit ? "hsl(var(--primary))" : "rgba(255,255,255,0.12)"}
                strokeOpacity={lit ? 0.35 + (i / 40) * 0.65 : 1}
                strokeWidth={long ? 1.4 : 0.8}
                style={{ transition: `stroke 300ms ${i * 30}ms, stroke-opacity 300ms ${i * 30}ms` }}
              />
            );
          })}
          <path d="M 30 100 A 70 70 0 0 1 170 100" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" strokeLinecap="round" />
          <path
            d="M 30 100 A 70 70 0 0 1 170 100"
            fill="none"
            stroke="url(#gauge-grad)"
            strokeWidth="6"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={100}
            strokeDashoffset={on ? 0 : 100}
            style={{ transition: "stroke-dashoffset 1.6s cubic-bezier(0.22,1,0.36,1)", filter: "drop-shadow(0 0 6px hsl(var(--primary) / 0.7))" }}
          />
          <g style={{ transform: `rotate(${on ? 180 : 0}deg)`, transformOrigin: "100px 100px", transition: "transform 1.6s cubic-bezier(0.34,1.2,0.64,1)" }}>
            <line x1="100" y1="100" x2="38" y2="100" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
          </g>
          <circle cx="100" cy="100" r="5" fill="hsl(var(--primary))" />
          <circle cx="100" cy="100" r="2" fill="black" />
        </svg>
        <div className="absolute inset-x-0 bottom-[22%] text-center">
          <div className="font-sora text-[clamp(2.5rem,6vw,3.75rem)] font-medium leading-none tracking-[-0.05em] text-white">
            {on ? <AnimatedNumber value={MAX_RATE.toLocaleString()} duration={1600} /> : "0"}
          </div>
          <div className="mt-1 font-code text-[10.5px] uppercase tracking-[0.16em] text-white/40">sends / minute</div>
        </div>
      </div>

      <div className="relative mt-6 space-y-2.5">
        {RATES.map((r, i) => (
          <div key={r.slug} className="grid grid-cols-[86px_1fr_64px] items-center gap-3 font-code text-[11px]">
            <span className={cn(r.slug === "enterprise" ? "text-primary" : "text-white/45")}>{r.name}</span>
            <span className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <span
                className={cn("block h-full origin-left rounded-full", r.slug === "enterprise" ? "bg-primary shadow-[0_0_12px_hsl(var(--primary))]" : "bg-white/25")}
                style={{
                  transform: `scaleX(${on ? Math.max(0.015, r.rate / MAX_RATE) : 0})`,
                  transition: `transform 1.1s cubic-bezier(0.22,1,0.36,1) ${300 + i * 90}ms`,
                }}
              />
            </span>
            <span className="text-right tabular-nums text-white/60">{r.rate.toLocaleString()}/min</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Onboarding() {
  const ref = useRef<HTMLOListElement>(null);
  const on = useInView(ref, { threshold: 0.35 });
  return (
    <section data-testid="enterprise-onboarding" className="relative px-5 py-28 text-white md:px-10">
      <div className="mx-auto max-w-[1400px]">
        <div className="font-code text-[11px] uppercase tracking-[0.18em] text-white/40">Onboarding</div>
        <RevealText
          as="h2"
          className="mt-5 max-w-[16ch] font-sora text-[clamp(2rem,4.2vw,3.5rem)] font-medium leading-[1.02] tracking-[-0.045em]"
          text="From first call to first send."
        />
        <ol ref={ref} className="relative mt-16 grid gap-10 md:grid-cols-3 md:gap-8">
          <span aria-hidden className="absolute left-[18px] right-[18px] top-[18px] hidden h-px bg-white/10 md:block">
            <span
              className="absolute inset-0 origin-left bg-gradient-to-r from-primary to-[#b8ffdc]"
              style={{ transform: `scaleX(${on ? 1 : 0})`, transition: "transform 1.8s cubic-bezier(0.22,1,0.36,1) 200ms" }}
            />
          </span>
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative">
              <span
                className={cn(
                  "relative grid h-9 w-9 place-items-center rounded-full font-code text-[12px] transition-all duration-700",
                  on ? "bg-primary text-black shadow-[0_0_24px_hsl(var(--primary)/0.6)]" : "bg-white/[0.05] text-white/40",
                )}
                style={{ transitionDelay: `${300 + i * 550}ms` }}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-6 font-sora text-[21px] font-medium tracking-[-0.02em]">{s.title}</h3>
              <p className="mt-2 max-w-sm text-[14.5px] leading-relaxed text-white/50">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default function Enterprise() {
  useScrollTriggerRefresh();
  return (
    <MarketingLayout immersive>
      <PageHero
        testId="enterprise-hero"
        eyebrow="Enterprise"
        title="Email infrastructure"
        muted="for high-volume senders."
        subtitle="Sending more than a million emails a month, or need custom terms? Tell us what you need and we'll work out a plan with you."
        actions={
          <>
            <MagneticButton to="/contact" testId="enterprise-cta">
              Talk to us <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </MagneticButton>
            <MagneticButton to="/pricing" variant="ghost">
              <Layers3 className="h-4 w-4" /> Compare plans
            </MagneticButton>
          </>
        }
        visual={
          <Reveal delay={0.2}>
            <ThroughputGauge />
          </Reveal>
        }
      />

      <section className="relative px-5 py-16 text-white md:px-10">
        <div className="mx-auto grid max-w-[1400px] gap-3 md:grid-cols-3">
          {ENTERPRISE.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.08}>
              <SpotlightCard className="h-full">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
                  <f.icon className="h-[18px] w-[18px]" />
                </span>
                <h3 className="mt-6 font-sora text-[20px] font-medium tracking-[-0.02em]">{f.title}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-white/50">{f.desc}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </section>

      <Onboarding />

      <FinalCta
        title="Let's talk about your volume."
        body="Custom pricing and hands-on onboarding. Talk to us about an Enterprise plan."
        testId="enterprise-final-cta"
        primary={{ to: "/contact", label: "Contact us" }}
        secondary={{ to: "/pricing", label: "See pricing" }}
      />
    </MarketingLayout>
  );
}
