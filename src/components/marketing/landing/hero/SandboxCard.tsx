import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import type { Ref } from "react";
import { HERO_FLOW, type FlowFocus } from "@/content/marketing/home-hero";
import { cn } from "@/lib/utils";
import { CountUp } from "./CountUp";
import { FlowCard, FlowCardHead, FlowChip, focusClass } from "./FlowCard";

/** Step 2a: the test copy, checked again each time the pulse arrives. */
export function SandboxCard({ cardRef, run, focus }: { cardRef: Ref<HTMLDivElement>; run: number; focus: FlowFocus }) {
  const still = useReducedMotion();
  const { title, chip, score, rows, note } = HERO_FLOW.sandbox;
  return (
    <FlowCard ref={cardRef} className="flex h-full flex-col">
      <FlowCardHead title={title} chip={<FlowChip muted>{chip}</FlowChip>} />
      <div className="px-2 pt-1 lg:grid lg:grid-cols-[auto_1fr] lg:items-center lg:gap-3 lg:px-3">
        <div className={cn("px-2 py-1.5", focusClass(focus === "score" || focus === "sandbox"))}>
          <p className="whitespace-nowrap text-[12px] text-muted-foreground">Spam score</p>
          <p className="mt-1 whitespace-nowrap text-[24px] font-medium tabular-nums leading-none tracking-tight">
            <CountUp to={score} run={run} />
            <span className="ml-1 text-[12px] tracking-normal text-muted-foreground">/ 10</span>
          </p>
        </div>
        <dl className={cn("px-2 py-1", focusClass(focus === "checks" || focus === "sandbox"))}>
          {rows.map(([name, value], i) => (
            <div key={name} className="flex items-center justify-between gap-2 py-1 text-[12px]">
              <dt className="truncate text-muted-foreground">{name}</dt>
              <motion.dd
                key={`${name}-${run}`}
                aria-label={value}
                initial={still || run === 0 ? false : { opacity: 0, x: 4 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + i * 0.12, duration: 0.35 }}
                className="flex shrink-0 items-center gap-1 text-emerald-700 dark:text-primary"
              >
                <Check className="h-3 w-3" />
                <span className="hidden sm:inline">{value}</span>
              </motion.dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="mt-auto px-4 pb-4 pt-2 text-[12px] leading-snug text-muted-foreground lg:px-5">{note}</p>
    </FlowCard>
  );
}
