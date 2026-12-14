import { useId } from "react";

export function Sparkline({ data = [], positive = true, height = 36, width = 80 }) {
  const gradientId = `spark-${useId().replace(/:/g, "")}`;
  if (!data?.length) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const step = width / (data.length - 1 || 1);
  const points = data.map((v, i) => `${i * step},${height - ((v - min) / range) * (height - 4) - 2}`).join(" ");
  const stroke = positive ? "hsl(var(--primary))" : "hsl(var(--destructive))";
  const lastY = height - ((data[data.length - 1] - min) / range) * (height - 4) - 2;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible" preserveAspectRatio="none">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.25" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon
        points={`0,${height} ${points} ${width},${height}`}
        fill={`url(#${gradientId})`}
        className="animate-fade"
        style={{ animationDelay: "400ms", animationDuration: "600ms" }}
      />
      <polyline
        points={points}
        pathLength={1}
        fill="none"
        stroke={stroke}
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        className="draw-in"
      />
      <circle
        cx={width}
        cy={lastY}
        r="1.75"
        fill={stroke}
        className="pop-in"
        style={{ animationDelay: "850ms" }}
      />
    </svg>
  );
}
