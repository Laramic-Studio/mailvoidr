import { useRef } from "react";
import { cn } from "@/lib/utils";

const CELL = 14;
const DOT = 10;

/**
 * A picture drawn as a grid of rounded dots: "1" cells are lit, "0" cells are faint.
 * A soft green light follows the mouse across it (written to CSS vars, no re-render).
 * Used by the marketing footer wordmark and the auth side panel logo.
 */
export function DotMatrix({
  rows,
  className,
  litOpacity = 0.16,
  offOpacity = 0.04,
  shimmer = false,
}: {
  rows: readonly string[];
  className?: string;
  litOpacity?: number;
  offOpacity?: number;
  /** A band of light sweeps across the lit dots every few seconds (off for reduced motion). */
  shimmer?: boolean;
}) {
  const glowRef = useRef<HTMLDivElement>(null);
  const cols = rows[0]?.length ?? 0;
  const w = cols * CELL;
  const h = rows.length * CELL;
  const inset = (CELL - DOT) / 2;

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const g = glowRef.current;
    if (!g || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    g.style.setProperty("--mx", `${e.clientX - r.left}px`);
    g.style.setProperty("--my", `${e.clientY - r.top}px`);
    g.style.opacity = "1";
  }
  function onLeave() {
    if (glowRef.current) glowRef.current.style.opacity = "0";
  }

  const grid = (fill: string, lit: number, off: number) => (
    <svg viewBox={`0 0 ${w} ${h}`} className="block w-full">
      {rows.flatMap((row, y) =>
        row.split("").map((c, x) => (
          <rect
            key={`${x},${y}`}
            x={x * CELL + inset}
            y={y * CELL + inset}
            width={DOT}
            height={DOT}
            rx={2.5}
            fill={fill}
            fillOpacity={c === "1" ? lit : off}
          />
        )),
      )}
    </svg>
  );

  return (
    <div aria-hidden onPointerMove={onMove} onPointerLeave={onLeave} className={cn("relative select-none", className)}>
      <div className="text-foreground">{grid("currentColor", litOpacity, offOpacity)}</div>
      {shimmer ? <div className="dot-shimmer pointer-events-none absolute inset-0">{grid("hsl(var(--primary))", 0.85, 0.12)}</div> : null}
      <div
        ref={glowRef}
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 [mask-image:radial-gradient(circle_110px_at_var(--mx)_var(--my),#000,transparent)]"
      >
        {grid("hsl(var(--primary))", 0.9, 0.3)}
      </div>
    </div>
  );
}

/** Pad a pattern with blank cells on every side. */
export function padRows(rows: readonly string[], x: number, y: number) {
  const width = (rows[0]?.length ?? 0) + x * 2;
  const blank = "0".repeat(width);
  const side = "0".repeat(x);
  return [
    ...Array.from({ length: y }, () => blank),
    ...rows.map((r) => side + r + side),
    ...Array.from({ length: y }, () => blank),
  ];
}
