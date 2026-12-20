import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { prefersReducedMotion } from "@/components/marketing/landing/useSmoothScroll";
import { AXIS } from "./chart-axis";
import { TrendTooltip, type TooltipRow } from "./TrendTooltip";

/** Parts of a total over time, stacked from the bottom up. `className` sets each part's fill. */
export function StackedBars<T extends { label: string }>({
  points,
  parts,
  tooltipRows,
  summary,
}: {
  points: T[];
  parts: { key: keyof T & string; className: string }[];
  tooltipRows: (point: NoInfer<T>) => TooltipRow[];
  /** What the chart shows, in words, for screen readers. */
  summary: string;
}) {
  return (
    <div role="img" aria-label={summary} className="h-full w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={points} margin={{ left: 0, right: 12, top: 12, bottom: 0 }} barCategoryGap="28%">
          <CartesianGrid stroke="hsl(var(--border))" strokeOpacity={0.7} vertical={false} />
          <XAxis dataKey="label" {...AXIS} tickMargin={10} minTickGap={36} />
          <YAxis {...AXIS} width={44} allowDecimals={false} tickFormatter={(value: number) => value.toLocaleString(undefined, { notation: "compact" })} />
          <Tooltip
            cursor={{ fill: "hsl(var(--foreground))", fillOpacity: 0.04 }}
            content={({ active, payload }) => {
              const point = payload?.[0]?.payload as T | undefined;
              return active && point ? <TrendTooltip title={point.label} rows={tooltipRows(point)} /> : null;
            }}
          />
          {parts.map(({ key, className }) => (
            <Bar key={key} dataKey={key} stackId="parts" maxBarSize={28} radius={3} fill="currentColor" stroke="hsl(var(--card))" strokeWidth={1} className={className} isAnimationActive={!prefersReducedMotion()} animationDuration={600} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
