import { motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { HERO_FLOW, type FlowFocus } from "@/content/marketing/home-hero";
import { DeliveryCard } from "./DeliveryCard";
import { FlowLines } from "./FlowLines";
import { HeroChat } from "./HeroChat";
import { RequestCard } from "./RequestCard";
import { SandboxCard } from "./SandboxCard";
import { useFlowLanes } from "./useFlowLanes";
import { useFlowPulse } from "./useFlowPulse";

const appear = (i: number) => ({
  initial: { opacity: 0, filter: "blur(6px)" },
  animate: { opacity: 1, filter: "blur(0px)" },
  transition: { delay: 0.4 + i * 0.15, duration: 0.8, ease: [0.22, 1, 0.36, 1] as const },
});

/** One email's journey: a row on wide screens, a column on small ones. */
export function FlowDiagram() {
  const still = useReducedMotion() ?? false;
  const { geo, wrap, cards } = useFlowLanes();
  const { strokes, glows, chip, liveStep, testRun } = useFlowPulse(geo, wrap, cards, still);
  const [focus, setFocus] = useState<FlowFocus>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const showFocus = useCallback((next: FlowFocus) => {
    window.clearTimeout(timer.current);
    setFocus(next);
    timer.current = window.setTimeout(() => setFocus(null), 3600);
  }, []);

  const enter = (i: number) => (still ? {} : appear(i));

  return (
    <div
      ref={wrap}
      className="relative mx-auto w-full max-w-[470px] lg:grid lg:max-w-[1180px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)_minmax(0,1.1fr)] lg:items-center lg:gap-10 xl:gap-16"
    >
      <p className="sr-only">{HERO_FLOW.label}</p>
      <FlowLines geo={geo} still={still} strokes={strokes} glows={glows} />

      <motion.div {...enter(0)} className="mx-auto w-[88%] lg:w-full">
        <RequestCard cardRef={cards.request} chipRef={chip} focus={focus} />
      </motion.div>

      <div className="mt-12 grid grid-cols-2 gap-3 lg:mt-0 lg:grid-cols-1 lg:gap-6">
        <motion.div {...enter(1)} className="min-w-0">
          <SandboxCard cardRef={cards.sandbox} run={testRun} focus={focus} />
        </motion.div>
        <motion.div {...enter(2)} className="min-w-0">
          <DeliveryCard cardRef={cards.live} step={liveStep} focus={focus} />
        </motion.div>
      </div>

      <motion.div {...enter(3)} className="mx-auto mt-12 w-[88%] lg:mt-0 lg:w-full">
        <HeroChat cardRef={cards.chat} onFocus={showFocus} />
      </motion.div>
    </div>
  );
}
