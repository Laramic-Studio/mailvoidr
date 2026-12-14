import { FEATURES_CHAPTERS, FEATURES_HERO, FEATURES_LIST } from "@/content/marketing/features";
import { MarketingButton } from "@/components/marketing/MarketingButton";
import { Reveal, RevealText, SectionLabel } from "@/components/marketing/landing/RevealText";
import { prefersReducedMotion } from "@/components/marketing/landing/useSmoothScroll";
import { FEATURE_ICONS } from "./featureIcons";

/** Which chapter each module lives in, so a tile can jump straight to it. */
const CHAPTER_OF = Object.fromEntries(
  FEATURES_CHAPTERS.flatMap((c, i) => c.features.map((title) => [title, { id: c.id, n: i + 1, kicker: c.kicker }])),
);

function jumpTo(id: string) {
  document.getElementById(`chapter-${id}`)?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
}

export function FeaturesHero() {
  return (
    <section data-testid="features-hero" className="relative px-5 pb-16 pt-36 text-white md:px-10 md:pt-44">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <SectionLabel>{FEATURES_HERO.eyebrow}</SectionLabel>
            <h1 className="mt-6 font-sora text-[clamp(2.5rem,5.2vw,4.25rem)] font-medium leading-[1.04] tracking-[-0.045em]">
              <RevealText as="span" onMount delay={0.05} className="block" text={FEATURES_HERO.title} />
              <RevealText as="span" onMount delay={0.2} className="block text-white/40" text={FEATURES_HERO.titleMuted} />
            </h1>
          </div>
          <div>
            <p className="max-w-md text-[16px] leading-relaxed text-white/55">{FEATURES_HERO.subtitle}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <MarketingButton to="/register" data-testid="features-cta-primary">
                Start sending free
              </MarketingButton>
              <MarketingButton to="/docs/quickstart" variant="secondary">
                Read the quickstart
              </MarketingButton>
            </div>
          </div>
        </div>

        {/* Every module at a glance. Each tile jumps to its chapter below. */}
        <div className="mt-16 flex items-baseline justify-between gap-4 md:mt-20">
          <p className="font-code text-[11px] uppercase tracking-[0.14em] text-white/40">{FEATURES_LIST.length} modules</p>
          <p className="text-[12.5px] text-white/35">
            <span className="mr-1.5 inline-block rounded border border-white/15 px-1 font-code text-[9.5px] uppercase tracking-wider text-white/50">Paid</span>
            not on the Free plan
          </p>
        </div>
        <Reveal className="mt-4">
          <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[#2b2b2b] bg-[#2b2b2b] md:grid-cols-3 lg:grid-cols-4">
            {FEATURES_LIST.map((f) => {
              const Icon = FEATURE_ICONS[f.icon];
              const chapter = CHAPTER_OF[f.title];
              return (
                <li key={f.title} className="bg-[#161616]">
                  <button
                    type="button"
                    onClick={() => chapter && jumpTo(chapter.id)}
                    className="group flex h-full w-full flex-col gap-5 p-4 text-left outline-none transition-colors hover:bg-[#1c1c1c] focus-visible:bg-[#1c1c1c] md:p-5"
                  >
                    <span className="flex w-full items-center justify-between gap-2">
                      <span className="grid h-8 w-8 place-items-center rounded-md border border-[#2b2b2b] bg-[#1c1c1c] text-white/60 transition-colors group-hover:border-primary/40 group-hover:text-primary">
                        <Icon className="h-4 w-4" />
                      </span>
                      {f.paid ? (
                        <span className="rounded border border-white/15 px-1 font-code text-[9.5px] uppercase tracking-wider text-white/50">Paid</span>
                      ) : null}
                    </span>
                    <span>
                      <span className="block text-[14px] font-medium text-white">{f.title}</span>
                      {chapter ? (
                        <span className="mt-0.5 block font-code text-[11px] text-white/35 transition-colors group-hover:text-primary">
                          {String(chapter.n).padStart(2, "0")} · {chapter.kicker} ↓
                        </span>
                      ) : null}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
