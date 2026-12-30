import { motion, useReducedMotion } from "framer-motion";
import { Bot, Check } from "lucide-react";
import { MarketingButton, marketingButtonClass } from "@/components/marketing/MarketingButton";
import { HOME_HERO_COPY } from "@/content/marketing/home-hero";
import { useCopy } from "@/hooks/useCopy";
import { PlaneTrail } from "./PlaneTrail";
import { useValley } from "./useValley";

const rise = (i: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 0.1 + i * 0.08, duration: 0.8, ease: [0.22, 1, 0.36, 1] as const },
});

/** The homepage's opening: the message inside a framed valley that the navbar is cut out of. */
export function FramedHero() {
  const still = useReducedMotion() ?? false;
  const { copied, copy } = useCopy();
  const valley = useValley(still);
  const fade = (i: number) => (still ? {} : rise(i));

  return (
    <section data-testid="landing-hero">
      <div className="p-2 pb-0 min-[1180px]:px-3 min-[1180px]:pt-3">
        <div data-hero-frame className="mkt-dark dark relative flex min-h-[620px] flex-col overflow-hidden rounded-[1.25rem] bg-[#0b281d] text-white h-[calc(100svh-16px)] max-h-[980px] min-[1180px]:h-[calc(100svh-24px)] min-[1180px]:min-h-[700px] min-[1180px]:rounded-[2rem]">
          <canvas ref={valley} aria-hidden className="absolute inset-0 h-full w-full" />
          <PlaneTrail className="pointer-events-none absolute right-[4%] top-[43%] hidden w-[27%] max-w-[420px] min-[1180px]:block" />

          <div className="relative mx-auto max-w-[960px] px-5 pt-[clamp(6.5rem,14svh,10.5rem)] text-center min-[1180px]:pt-[clamp(8.5rem,19svh,12rem)]">
            <motion.h1 {...fade(0)} className="text-balance text-[clamp(2.5rem,5.2vw,4.5rem)] font-normal leading-[1.04] tracking-[-0.04em]">
              {HOME_HERO_COPY.title}
            </motion.h1>
            <motion.p {...fade(1)} className="mx-auto mt-5 max-w-[38rem] text-pretty text-[16px] leading-relaxed text-white/80 md:text-[18px]">
              {HOME_HERO_COPY.subtitle}
            </motion.p>
            <motion.div {...fade(2)} className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
              <MarketingButton to="/register" size="lg" data-testid="hero-cta-primary" className="border-transparent bg-white text-[#0b281d] hover:border-transparent hover:bg-[#dff3e6]">
                {HOME_HERO_COPY.primaryCta}
              </MarketingButton>
              <button
                type="button"
                data-testid="hero-cta-agent"
                title={HOME_HERO_COPY.agentPrompt}
                onClick={() => copy(HOME_HERO_COPY.agentPrompt)}
                className={marketingButtonClass("secondary", "lg", "gap-2 bg-[#174633] text-white hover:bg-[#1d553f]")}
              >
                {copied ? <Check className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                <span aria-live="polite">{copied ? HOME_HERO_COPY.agentCopied : HOME_HERO_COPY.agentCta}</span>
              </button>
            </motion.div>
            <motion.p {...fade(3)} className="mt-4 text-[13px] text-white/75">{HOME_HERO_COPY.note}</motion.p>
          </div>
        </div>
      </div>
    </section>
  );
}
