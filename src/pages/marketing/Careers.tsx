import { motion, useReducedMotion } from "framer-motion";
import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { CareersAreas } from "@/components/marketing/careers/CareersAreas";
import { CareersForm } from "@/components/marketing/careers/CareersForm";
import { MarketingButton, marketingButtonClass } from "@/components/marketing/MarketingButton";
import { useScrollTriggerRefresh } from "@/components/marketing/landing/useScrollTriggerRefresh";
import { CAREERS_HERO } from "@/content/marketing/careers";

const rise = (i: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 0.1 + i * 0.08, duration: 0.8, ease: [0.22, 1, 0.36, 1] as const },
});

export default function Careers() {
  useScrollTriggerRefresh();
  const still = useReducedMotion();
  const fade = (i: number) => (still ? {} : rise(i));

  return (
    <MarketingLayout immersive>
      <section data-testid="careers-hero" className="px-5 pb-12 pt-[138px] md:px-10 md:pb-16 md:pt-[154px]">
        <div className="mx-auto max-w-[900px] text-center">
          <motion.h1 {...fade(0)} className="text-balance text-[clamp(2.5rem,5vw,4.2rem)] font-normal leading-[1.04] tracking-[-0.04em]">
            {CAREERS_HERO.title}
          </motion.h1>
          <motion.p {...fade(1)} className="mx-auto mt-6 max-w-[38rem] text-pretty text-[16px] leading-relaxed text-muted-foreground md:text-[18px]">
            {CAREERS_HERO.subtitle}
          </motion.p>
          <motion.div {...fade(2)} className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
            <a href="#reach-out" data-testid="careers-cta-primary" className={marketingButtonClass("primary", "lg")}>
              {CAREERS_HERO.primaryCta}
            </a>
            <MarketingButton to="/about" variant="secondary" size="lg">
              {CAREERS_HERO.secondaryCta}
            </MarketingButton>
          </motion.div>
        </div>
      </section>
      <CareersAreas />
      <CareersForm />
    </MarketingLayout>
  );
}
