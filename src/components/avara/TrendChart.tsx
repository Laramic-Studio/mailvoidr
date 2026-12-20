import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { prefersReducedMotion } from "@/components/marketing/landing/useSmoothScroll";
import { AXIS } from "./chart-axis";
import { TrendTooltip, type TooltipRow } from "./TrendTooltip";

/** One measure over time, or two that share a scale. Hovering shows the rows the caller picks for that point. */
export function TrendChart<T extends { label: string }>({
  points,
  dataKey,
  second,
  percent,
  tooltipRows,
  summary,
}: {
  points: T[];
  dataKey: keyof T & string;
  /** Another measure on the same scale, drawn as a blue line. */
  second?: keyof T & string;
  /** The values are shares of 100. A missing value leaves that point out. */
  percent?: boolean;
  tooltipRows: (point: NoInfer<T>) => TooltipRow[];
  /** What the chart shows, in words, for screen readers. */
  summary: string;
}) {
  // A single value makes no line, so it is drawn as a dot.
  const lonely = points.filter((point) => point[dataKey] != null).length === 1 && { r: 4, strokeWidth: 0, fill: "hsl(var(--primary))" };

  return (
    <div role="img" aria-label={summary} className="h-full w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ left: 0, right: 12, top: 12, bottom: 0 }}>
          <CartesianGrid stroke="hsl(var(--border))" strokeOpacity={0.7} vertical={false} />
          <XAxis dataKey="label" {...AXIS} tickMargin={10} minTickGap={36} />
          <YAxis {...AXIS} width={44} allowDecimals={false} domain={percent ? [0, 100] : undefined} tickFormatter={(value: number) => (percent ? `${value}%` : value.toLocaleString(undefined, { notation: "compact" }))} />
          <Tooltip
            cursor={{ stroke: "hsl(var(--muted-foreground))", strokeOpacity: 0.4 }}
            content={({ active, payload }) => {
              const point = payload?.[0]?.payload as T | undefined;
              return active && point ? <TrendTooltip title={point.label} rows={tooltipRows(point)} /> : null;
            }}
          />
          <Area
            connectNulls
            dot={lonely}
            type="monotone"
            dataKey={dataKey}
            stroke="hsl(var(--primary))"
            strokeWidth={2}
            fill="hsl(var(--primary))"
            fillOpacity={0.1}
            isAnimationActive={!prefersReducedMotion()}
            animationDuration={700}
            animationEasing="ease-out"
            activeDot={{ r: 5, strokeWidth: 2, stroke: "hsl(var(--card))" }}
          />
          {second && (
            <Area
              type="monotone"
              dataKey={second}
              stroke="hsl(var(--chart-2))"
              strokeWidth={2}
              fill="none"
              isAnimationActive={!prefersReducedMotion()}
              animationDuration={700}
              animationEasing="ease-out"
              activeDot={{ r: 5, strokeWidth: 2, stroke: "hsl(var(--card))" }}
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
