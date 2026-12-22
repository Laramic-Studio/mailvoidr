import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { TrendTooltip, type TooltipRow } from "./TrendTooltip";

/**
 * ECharts tooltip that shows our own TrendTooltip card for the hovered point,
 * so a chart can list rows it does not draw (e.g. Delivered under a Sent line).
 */
export function trendTooltipOption<T extends { label: string }>(
  points: T[],
  tooltipRows: (point: T) => TooltipRow[],
  cursor: "line" | "shadow",
) {
  return {
    show: true,
    trigger: "axis",
    confine: true,
    backgroundColor: "transparent",
    borderWidth: 0,
    padding: 0,
    extraCssText: "box-shadow:none;",
    axisPointer:
      cursor === "line"
        ? { type: "line", lineStyle: { color: "rgba(128,128,128,0.45)", width: 1, type: [3, 3] } }
        : { type: "shadow", shadowStyle: { color: "rgba(128,128,128,0.08)" } },
    formatter: (params: unknown) => {
      const first = (Array.isArray(params) ? params[0] : params) as { dataIndex?: number } | undefined;
      const point = first?.dataIndex != null ? points[first.dataIndex] : undefined;
      return point ? renderToStaticMarkup(createElement(TrendTooltip, { title: point.label, rows: tooltipRows(point) })) : "";
    },
  };
}
