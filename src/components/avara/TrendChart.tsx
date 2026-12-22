import { useMemo } from "react";
import { EChartsAreaChart, type ChartConfig } from "@/components/evilcharts/charts/echarts-area-chart";
import { prefersReducedMotion } from "@/components/marketing/landing/useSmoothScroll";
import { trendTooltipOption } from "./chart-tooltip";
import type { TooltipRow } from "./TrendTooltip";

const compact = (value: number) => value.toLocaleString(undefined, { notation: "compact" });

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
  /** Another measure on the same scale, drawn as a dashed line. */
  second?: keyof T & string;
  /** The values are shares of 100. A missing value leaves that point out. */
  percent?: boolean;
  tooltipRows: (point: NoInfer<T>) => TooltipRow[];
  /** What the chart shows, in words, for screen readers. */
  summary: string;
}) {
  const lonely = points.filter((point) => point[dataKey] != null).length === 1;

  const config = useMemo<ChartConfig>(() => {
    const result: ChartConfig = { [dataKey]: { label: dataKey, colors: { light: ["hsl(var(--foreground))"] } } };
    if (second) result[second] = { label: second, colors: { light: ["hsl(var(--muted-foreground))"] } };
    return result;
  }, [dataKey, second]);

  const chartOptions = useMemo(() => ({ tooltip: trendTooltipOption(points, tooltipRows, "line") }), [points, tooltipRows]);

  return (
    <div role="img" aria-label={summary} className="h-full w-full">
      <EChartsAreaChart
        data={points as unknown as Record<string, unknown>[]}
        config={config}
        xDataKey="label"
        curveType="smooth"
        animation={!prefersReducedMotion()}
        chartOptions={chartOptions}
        className="h-full w-full"
      >
        <EChartsAreaChart.Grid />
        <EChartsAreaChart.XAxis dataKey="label" />
        <EChartsAreaChart.YAxis max={percent ? 100 : undefined} tickFormatter={(value) => (percent ? `${value}%` : compact(value))} />
        {second && <EChartsAreaChart.Area dataKey={second} variant="none" strokeVariant="dashed" connectNulls />}
        <EChartsAreaChart.Area dataKey={dataKey} variant="lines" strokeVariant="solid" connectNulls>
          {/* A single value makes no line, so it is drawn as a dot. */}
          {lonely && <EChartsAreaChart.Dot variant="default" />}
        </EChartsAreaChart.Area>
      </EChartsAreaChart>
    </div>
  );
}
