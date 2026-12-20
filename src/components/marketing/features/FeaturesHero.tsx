import { motion, useReducedMotion } from "framer-motion";
import { MarketingButton } from "@/components/marketing/MarketingButton";
import { FEATURE_GROUPS, FEATURES_HERO } from "@/content/marketing/features";

const rise = (i: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 0.1 + i * 0.08, duration: 0.8, ease: [0.22, 1, 0.36, 1] as const },
});

/** The page's opening: what this page lists, and a way to jump to each group. */
export function FeaturesHero() {
  const still = useReducedMotion();
  const fade = (i: number) => (still ? {} : rise(i));

  return (
    <section data-testid="features-hero" className="px-5 pb-12 pt-[138px] md:px-10 md:pb-16 md:pt-[154px]">
      <div className="mx-auto max-w-[900px] text-center">
        <motion.h1 {...fade(0)} className="text-balance text-[clamp(2.5rem,5vw,4.2rem)] font-normal leading-[1.04] tracking-[-0.04em]">
          {FEATURES_HERO.title}
        </motion.h1>
        <motion.p {...fade(1)} className="mx-auto mt-6 max-w-[38rem] text-pretty text-[16px] leading-relaxed text-muted-foreground md:text-[18px]">
          {FEATURES_HERO.subtitle}
        </motion.p>
        <motion.div {...fade(2)} className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
          <MarketingButton to="/register" size="lg" data-testid="features-cta-primary">
            {FEATURES_HERO.primaryCta}
          </MarketingButton>
          <MarketingButton to="/pricing" variant="secondary" size="lg">
            {FEATURES_HERO.secondaryCta}
          </MarketingButton>
        </motion.div>
        <motion.p {...fade(3)} className="mt-4 text-[13px] text-muted-foreground">
          {FEATURES_HERO.note}
        </motion.p>

        <motion.nav {...fade(4)} aria-label="Jump to" className="mt-14 flex flex-wrap items-center justify-center gap-2">
          {FEATURE_GROUPS.map((group) => (
            <a
              key={group.id}
              href={`#${group.id}`}
              className="inline-flex h-9 items-center gap-2 rounded-full bg-foreground/[0.05] pl-4 pr-3 text-[13.5px] text-muted-foreground transition-colors duration-300 hover:bg-foreground/[0.09] hover:text-foreground"
            >
              {group.title}
              <span className="text-[12px] tabular-nums text-muted-foreground/70">{group.features.length}</span>
            </a>
          ))}
        </motion.nav>
      </div>
    </section>
  );
}
