import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Sparkline } from "@/components/Sparkline";
import { AnimatedNumber } from "@/components/AnimatedNumber";

export function StatCard({ label, value, delta, trend = "up", series, testid, index = 0 }) {
  const positive = trend === "up";
  return (
    <div
      data-testid={testid || `stat-${label.toLowerCase().replace(/\s+/g, "-")}`}
      className="stagger-item group relative flex flex-col gap-3 overflow-hidden border border-border bg-card p-5 transition-colors duration-200 hover:bg-accent/40"
      style={{ ["--i" as string]: index }}
    >
      {/* Hairline that sweeps in from the left on hover */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-primary transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
      />
      <div className="flex items-start justify-between">
        <span className="label-mono">{label}</span>
        {delta && (
          <span
            className={`inline-flex items-center gap-0.5 font-mono text-[11px] transition-transform duration-200 group-hover:-translate-y-px ${
              positive ? "text-primary" : "text-destructive"
            }`}
          >
            {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {delta}
          </span>
        )}
      </div>
      <div className="flex items-end justify-between gap-3">
        <AnimatedNumber value={value} className="text-2xl font-medium tracking-tight" />
        {series && (
          <div className="h-9 w-20 opacity-80 transition-opacity group-hover:opacity-100">
            <Sparkline data={series} positive={positive} />
          </div>
        )}
      </div>
    </div>
  );
}
