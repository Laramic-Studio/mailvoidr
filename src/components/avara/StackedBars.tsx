import { useMemo } from "react";
import { EChartsBarChart, type ChartConfig } from "@/components/evilcharts/charts/echarts-bar-chart";
import { prefersReducedMotion } from "@/components/marketing/landing/useSmoothScroll";
import { trendTooltipOption } from "./chart-tooltip";
import type { TooltipRow } from "./TrendTooltip";

/** A part's colour in light and dark mode: any CSS colour, including `hsl(var(--primary))`. */
export interface PartColor {
  light: string;
  dark?: string;
}

/** Parts of a total over time, stacked from the bottom up. */
export function StackedBars<T extends { label: string }>({
  points,
  parts,
  tooltipRows,
  summary,
}: {
  points: T[];
  parts: { key: keyof T & string; color: PartColor }[];
  tooltipRows: (point: NoInfer<T>) => TooltipRow[];
  /** What the chart shows, in words, for screen readers. */
  summary: string;
}) {
  const config = useMemo<ChartConfig>(
    () =>
      Object.fromEntries(
        parts.map(({ key, color }) => [key, { label: key, colors: { light: [color.light], dark: [color.dark ?? color.light] } }]),
      ),
    [parts],
  );

  const chartOptions = useMemo(() => ({ tooltip: trendTooltipOption(points, tooltipRows, "shadow") }), [points, tooltipRows]);

  return (
    <div role="img" aria-label={summary} className="h-full w-full">
      <EChartsBarChart
        data={points as unknown as Record<string, unknown>[]}
        config={config}
        xDataKey="label"
        stackType="stacked"
        barRadius={4}
        animation={!prefersReducedMotion()}
        chartOptions={chartOptions}
        className="h-full w-full"
      >
        <EChartsBarChart.Grid />
        <EChartsBarChart.XAxis dataKey="label" />
        <EChartsBarChart.YAxis tickFormatter={(value) => Number(value).toLocaleString(undefined, { notation: "compact" })} />
        {parts.map(({ key }) => (
          <EChartsBarChart.Bar key={key} dataKey={key} variant="gradient" />
        ))}
      </EChartsBarChart>
    </div>
  );
}
