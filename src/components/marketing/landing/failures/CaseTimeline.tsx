import { cn } from "@/lib/utils";
import { DOT, TEXT, type Step } from "./cases";

/** What happened to one email, step by step. Steps not reached yet stay faint. */
export function CaseTimeline({ steps, shown }: { steps: Step[]; shown: number }) {
  return (
    <ol aria-label="What happened" className="relative">
      {steps.map(({ when, text, tone }, i) => {
        const on = i < shown;
        return (
          <li
            key={text}
            className={cn(
              "relative grid grid-cols-[9px_1fr] gap-x-4 pb-5 transition-opacity duration-500 last:pb-0 sm:grid-cols-[9px_76px_1fr]",
              on ? "opacity-100" : "opacity-20",
            )}
          >
            {i < steps.length - 1 && (
              <span
                aria-hidden
                className={cn("absolute bottom-[-2px] left-1 top-[17px] w-px transition-colors duration-500", i < shown - 1 ? "bg-foreground/25" : "bg-foreground/10")}
              />
            )}
            <span aria-hidden className={cn("mt-[6px] h-[9px] w-[9px] rounded-full transition-colors duration-500", on ? DOT[tone ?? "ok"] : "bg-foreground/20")} />
            <span className="text-[12.5px] leading-[21px] tabular-nums text-muted-foreground">{when}</span>
            <span className={cn("col-start-2 text-[14.5px] leading-[21px] sm:col-start-3", on && tone && TEXT[tone])}>{text}</span>
          </li>
        );
      })}
    </ol>
  );
}
