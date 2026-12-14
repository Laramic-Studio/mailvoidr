import { useRef } from "react";
import { Check } from "lucide-react";
import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { FounderLetter } from "@/components/marketing/about/FounderLetter";
import { SimpleCta } from "@/components/marketing/SimpleCta";
import { Reveal, RevealText, SectionLabel } from "@/components/marketing/landing/RevealText";
import { useInView } from "@/components/marketing/landing/useInView";
import { useScrollTriggerRefresh } from "@/components/marketing/landing/useScrollTriggerRefresh";
import { cn } from "@/lib/utils";
import { ABOUT_BEFORE, ABOUT_CTA, ABOUT_FACTS, ABOUT_FOCUS, ABOUT_HERO, ABOUT_SHIPPED } from "@/content/marketing/about";

const H2 = "font-sora text-[clamp(2.1rem,3.8vw,3.4rem)] font-medium leading-[1.04] tracking-[-0.045em]";
const CARD = "rounded-xl border border-[#2b2b2b] bg-[#161616]";

/** Before: four scattered tools. After: one email, followed in one log. The log fills in on scroll. */
function BeforeAfter() {
  const ref = useRef<HTMLDivElement>(null);
  const on = useInView(ref, { threshold: 0.35 });

  return (
    <div ref={ref} className="mt-12 grid gap-3 lg:grid-cols-2">
      <div className={cn(CARD, "overflow-hidden")}>
        <div className="flex items-center justify-between border-b border-[#262626] px-5 py-3.5">
          <span className="font-code text-[11px] uppercase tracking-[0.12em] text-white/45">Before</span>
          <span className="font-code text-[11px] text-white/30">4 tools · 4 logins</span>
        </div>
        <ul className="divide-y divide-[#262626]">
          {ABOUT_BEFORE.tools.map((t, i) => (
            <li
              key={t.name}
              className="flex items-center justify-between gap-4 px-5 py-4 transition-opacity duration-700"
              style={{ opacity: on ? 0.55 : 1, transitionDelay: `${900 + i * 120}ms` }}
            >
              <div>
                <p className="text-[14.5px] text-white/85">{t.name}</p>
                <p className="mt-0.5 font-code text-[11.5px] text-white/40">{t.detail}</p>
              </div>
              <span className="rounded border border-dashed border-white/15 px-2 py-0.5 font-code text-[10.5px] text-white/40">{t.logs}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className={cn(CARD, "overflow-hidden border-primary/40")}>
        <div className="flex items-center justify-between border-b border-[#262626] px-5 py-3.5">
          <span className="font-code text-[11px] uppercase tracking-[0.12em] text-primary">In MailVoidr</span>
          <span className="font-code text-[11px] text-white/30">1 workspace · 1 log</span>
        </div>
        <ol className="relative px-5 py-4">
          <span aria-hidden className="absolute bottom-7 left-[27px] top-7 w-px bg-[#2b2b2b]" />
          {ABOUT_BEFORE.after.map((row, i) => (
            <li
              key={row.event}
              className="relative flex items-center gap-4 py-2.5 transition-[opacity,transform] duration-500"
              style={{
                opacity: on ? 1 : 0,
                transform: on ? "none" : "translateY(6px)",
                transitionDelay: `${i * 160}ms`,
              }}
            >
              <span className="relative z-10 h-[9px] w-[9px] shrink-0 rounded-full bg-primary shadow-[0_0_0_4px_#161616]" />
              <span className="w-[68px] shrink-0 font-code text-[11.5px] text-white/35">{row.time}</span>
              <span className="min-w-0 flex-1 truncate font-code text-[12.5px] text-white/90">{row.event}</span>
              <span className="hidden shrink-0 font-code text-[11.5px] text-primary sm:inline">{row.note}</span>
            </li>
          ))}
        </ol>
        <p className="border-t border-[#262626] px-5 py-3 text-[11.5px] text-white/30">Example email.</p>
      </div>
    </div>
  );
}

export default function About() {
  useScrollTriggerRefresh();

  return (
    <MarketingLayout immersive>
      {/* Hero: the founder's letter */}
      <section data-testid="about-hero" className="relative px-5 pb-16 pt-36 text-white md:px-10 md:pt-44">
        <div className="mx-auto max-w-[1400px]">
          <SectionLabel>{ABOUT_HERO.eyebrow}</SectionLabel>
          <h1 className="mt-6 font-sora text-[clamp(2.5rem,5.2vw,4.25rem)] font-medium leading-[1.04] tracking-[-0.045em]">
            <RevealText as="span" onMount delay={0.05} className="block" text={ABOUT_HERO.title} />
            <RevealText as="span" onMount delay={0.2} className="block text-white/40" text={ABOUT_HERO.titleMuted} />
          </h1>
          <div className="mt-20 md:mt-28">
            <FounderLetter />
          </div>
        </div>

        <Reveal className="mx-auto mt-24 max-w-[1400px] md:mt-32">
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[#2b2b2b] bg-[#2b2b2b] lg:grid-cols-4">
            {ABOUT_FACTS.map(([value, label]) => (
              <div key={label} className="bg-[#161616] px-5 py-6 md:px-6">
                <dt className="sr-only">{label}</dt>
                <dd className="font-sora text-[clamp(1.6rem,2.6vw,2.2rem)] font-medium leading-none tracking-[-0.04em]">{value}</dd>
                <dd className="mt-2.5 text-[13px] text-white/45">{label}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      {/* Why it exists */}
      <section data-testid="about-why" className="relative px-5 py-24 text-white md:px-10 md:py-32">
        <div className="mx-auto max-w-[1400px]">
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <SectionLabel>{ABOUT_BEFORE.eyebrow}</SectionLabel>
              <RevealText as="h2" className={cn("mt-4 max-w-[16ch]", H2)} text={ABOUT_BEFORE.title} />
            </div>
            <p className="max-w-md text-[15px] leading-relaxed text-white/50 lg:justify-self-end">{ABOUT_BEFORE.body}</p>
          </div>
          <BeforeAfter />
        </div>
      </section>

      {/* What works today */}
      <section data-testid="about-shipped" className="relative px-5 py-24 text-white md:px-10 md:py-32">
        <div className="mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <div className="lg:sticky lg:top-32">
              <SectionLabel>{ABOUT_SHIPPED.eyebrow}</SectionLabel>
              <RevealText as="h2" className={cn("mt-4 max-w-[12ch]", H2)} text={ABOUT_SHIPPED.title} />
              <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-white/50">{ABOUT_SHIPPED.body}</p>
            </div>
          </div>
          <Reveal>
            <ul className={cn(CARD, "divide-y divide-[#262626]")}>
              {ABOUT_SHIPPED.items.map((item) => {
                const shipped = item.status === "shipped";
                return (
                  <li key={item.name} className="flex items-center gap-3 px-5 py-4">
                    <span
                      className={cn(
                        "grid h-5 w-5 shrink-0 place-items-center rounded-full",
                        shipped ? "bg-primary/15 text-primary" : "border border-dashed border-white/25",
                      )}
                    >
                      {shipped ? <Check className="h-3 w-3" /> : null}
                    </span>
                    <span className={cn("text-[14.5px]", shipped ? "text-white/85" : "text-white/55")}>{item.name}</span>
                    <span
                      className={cn(
                        "ml-auto shrink-0 rounded border px-1.5 py-0.5 font-code text-[10px] uppercase tracking-wider",
                        shipped ? "border-primary/30 text-primary" : "border-amber-300/30 text-amber-200/80",
                      )}
                    >
                      {shipped ? "Shipped" : "Coming"}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* How we build */}
      <section data-testid="about-focus" className="relative px-5 py-24 text-white md:px-10 md:py-32">
        <div className="mx-auto max-w-[1400px]">
          <SectionLabel>{ABOUT_FOCUS.eyebrow}</SectionLabel>
          <RevealText as="h2" className={cn("mt-4", H2)} text={ABOUT_FOCUS.title} />
          <div className="mt-12 grid gap-3 md:grid-cols-3">
            {ABOUT_FOCUS.items.map((item, i) => (
              <Reveal key={item.title} delay={i * 0.06} className="h-full">
                <div className={cn(CARD, "h-full p-6 transition-colors duration-300 hover:border-white/20 md:p-7")}>
                  <p className="font-code text-[11.5px] text-primary">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mt-6 text-[18px] font-medium tracking-[-0.01em]">{item.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-white/50">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <SimpleCta testId="about-cta" title={ABOUT_CTA.title} note={ABOUT_CTA.note} secondary={{ to: "/contact", label: "Contact us" }} />
    </MarketingLayout>
  );
}
