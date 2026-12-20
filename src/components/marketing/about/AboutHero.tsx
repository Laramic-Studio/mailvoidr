import { RevealText, SectionLabel } from "@/components/marketing/landing/RevealText";
import { ABOUT_HERO } from "@/content/marketing/about";

export function AboutHero() {
  return (
    <section data-testid="about-hero" className="relative px-5 pb-16 pt-36 text-white md:px-10 md:pt-44">
      <div className="mx-auto grid max-w-[1400px] gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
        <div>
          <SectionLabel>{ABOUT_HERO.eyebrow}</SectionLabel>
          <h1 className="mt-6 font-sora text-[clamp(2.5rem,5.2vw,4.25rem)] font-medium leading-[1.04] tracking-[-0.045em]">
            <RevealText as="span" onMount delay={0.05} className="block" text={ABOUT_HERO.title} />
            <RevealText as="span" onMount delay={0.2} className="block text-white/40" text={ABOUT_HERO.titleMuted} />
          </h1>
        </div>
        <p className="max-w-md text-[16px] leading-relaxed text-white/55 lg:justify-self-end">{ABOUT_HERO.body}</p>
      </div>
    </section>
  );
}
