import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { Sparkline } from "@/components/Sparkline";
import { cn } from "@/lib/utils";
import { TRAY } from "./styles";

export interface Metric {
  key: string;
  label: string;
  value: string;
  /** Muted text under the number. */
  note: string;
  /** Change since the last period. `good` sets the colour, because a rising bounce rate is bad. */
  change?: { text: string; rising: boolean; good: boolean };
  series?: number[];
}

/** One headline number: what changed, and a small line of how it moved. */
export function MetricCard({ metric, index = 0, testId }: { metric: Metric; index?: number; testId?: string }) {
  const { label, value, note, change, series } = metric;
  const Arrow = change?.rising ? ArrowUpRight : ArrowDownRight;

  return (
    <div data-testid={testId} className={cn(TRAY, "stagger-item flex min-w-0 flex-col px-5 py-5 sm:px-6")} style={{ ["--i" as string]: index }}>
      <p className="text-[13px] text-muted-foreground">{label}</p>
      <div className="mt-2 flex items-end sm:h-9 justify-between gap-3">
        <AnimatedNumber value={value} className="text-[26px] font-medium leading-none tracking-tight" />
        {series && (
          <div aria-hidden className="hidden h-9 w-20 shrink-0 sm:block">
            <Sparkline data={series} positive={change?.good ?? true} />
          </div>
        )}
      </div>
      <p className="mt-3.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 [overflow-wrap:anywhere] text-[12.5px] tabular-nums text-muted-foreground">
        {change && (
          <span className={cn("inline-flex items-center gap-0.5 font-medium", change.good ? "text-emerald-700 dark:text-primary" : "text-rose-700 dark:text-rose-400")}>
            <Arrow className="h-3.5 w-3.5" />
            {change.text}
          </span>
        )}
        {note}
      </p>
    </div>
  );
}
