import { motion, useReducedMotion } from "framer-motion";
import { Bot, Check } from "lucide-react";
import { useCopy } from "@/hooks/useCopy";
import { MarketingButton, marketingButtonClass } from "@/components/marketing/MarketingButton";
import { HOME_HERO_COPY } from "@/content/marketing/home-hero";
import { FlowDiagram } from "./hero/FlowDiagram";

const rise = (i: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 0.1 + i * 0.08, duration: 0.8, ease: [0.22, 1, 0.36, 1] as const },
});

/** The homepage's opening: the message in the middle, the product drawn below it. */
export function FlowHero() {
  const still = useReducedMotion();
  const { copied, copy } = useCopy();
  const fade = (i: number) => (still ? {} : rise(i));

  return (
    <section data-testid="landing-hero" className="relative px-5 pb-20 pt-[138px] md:px-10 md:pb-28 md:pt-[154px]">
      <div className="mx-auto max-w-[1000px] text-center">
        <motion.h1 {...fade(0)} className="text-balance text-[clamp(2.6rem,5.4vw,4.6rem)] font-normal leading-[1.04] tracking-[-0.04em]">
          {HOME_HERO_COPY.title}
        </motion.h1>
        <motion.p {...fade(1)} className="mx-auto mt-6 max-w-[38rem] text-pretty text-[16px] leading-relaxed text-muted-foreground md:text-[18px]">
          {HOME_HERO_COPY.subtitle}
        </motion.p>
        <motion.div {...fade(2)} className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
          <MarketingButton to="/register" size="lg" data-testid="hero-cta-primary">
            {HOME_HERO_COPY.primaryCta}
          </MarketingButton>
          <button
            type="button"
            data-testid="hero-cta-agent"
            title={HOME_HERO_COPY.agentPrompt}
            onClick={() => copy(HOME_HERO_COPY.agentPrompt)}
            className={marketingButtonClass("secondary", "lg", "gap-2")}
          >
            {copied ? <Check className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            <span aria-live="polite">{copied ? HOME_HERO_COPY.agentCopied : HOME_HERO_COPY.agentCta}</span>
          </button>
        </motion.div>
        <motion.p {...fade(3)} className="mt-4 text-[13px] text-muted-foreground">
          {HOME_HERO_COPY.note}
        </motion.p>
      </div>
      <div className="mt-20 md:mt-28">
        <FlowDiagram />
      </div>
    </section>
  );
}
