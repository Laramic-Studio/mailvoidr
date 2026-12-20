import type { ReactNode } from 'react';

/** [x, y, z]: x runs down-right, y runs down-left, z runs up. */
export type Point = readonly [number, number, number];

export const LINE = 'hsl(var(--foreground) / 0.5)';
export const FAINT = 'hsl(var(--foreground) / 0.2)';
export const ACCENT = 'hsl(var(--primary))';
export const FACE = 'hsl(var(--card))';
const SHADE = 'hsl(var(--foreground) / 0.035)';

const at = ([x, y, z]: Point) => [((x - y) * 0.866).toFixed(1), ((x + y) * 0.5 - z).toFixed(1)] as const;
const path = (points: readonly Point[]) => points.map((p) => at(p).join(',')).join(' ');

/** The four corners of a flat rectangle centred on (x, y) at height z. */
export const rect = (w: number, d: number, z = 0, x = 0, y = 0): Point[] => [
  [x - w / 2, y - d / 2, z],
  [x + w / 2, y - d / 2, z],
  [x + w / 2, y + d / 2, z],
  [x - w / 2, y + d / 2, z],
];

/** A filled shape. `faint` is for parts that sit behind or between the main ones. */
export function Shape({ points, faint, accent, shaded }: { points: readonly Point[]; faint?: boolean; accent?: boolean; shaded?: boolean }) {
  return (
    <g strokeLinejoin="round">
      <polygon points={path(points)} fill={FACE} />
      <polygon points={path(points)} fill={shaded || faint ? SHADE : 'none'} stroke={accent ? ACCENT : faint ? FAINT : LINE} />
    </g>
  );
}

export function Line({ points, faint, accent, dashed, flow }: { points: readonly Point[]; faint?: boolean; accent?: boolean; dashed?: boolean; flow?: boolean }) {
  return (
    <polyline
      points={path(points)}
      fill="none"
      stroke={accent ? ACCENT : faint ? FAINT : LINE}
      strokeDasharray={flow ? '3 3' : dashed ? '2 3' : undefined}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={flow ? 'iso-flow' : undefined}
    />
  );
}

/** The small glowing point that marks what is missing or next. */
export function Dot({ point, muted }: { point: Point; muted?: boolean }) {
  const [cx, cy] = at(point);
  if (muted) return <circle cx={cx} cy={cy} r="1.7" fill="hsl(var(--foreground) / 0.3)" />;
  return (
    <g fill={ACCENT}>
      <circle cx={cx} cy={cy} r="6" opacity="0.2" />
      <circle cx={cx} cy={cy} r="2.8" />
    </g>
  );
}

export function Cross({ point: [x, y, z] }: { point: Point }) {
  return (
    <>
      <Line accent points={[[x - 4, y, z], [x + 4, y, z]]} />
      <Line accent points={[[x, y - 4, z], [x, y + 4, z]]} />
    </>
  );
}

/** A solid block standing on the floor at (x, y). */
export function Block({ x = 0, y = 0, w, d, h, z = 0, dashed }: { x?: number; y?: number; w: number; d: number; h: number; z?: number; dashed?: boolean }) {
  const [, b, c, e] = rect(w, d, z, x, y);
  const [a2, b2, c2, e2] = rect(w, d, z + h, x, y);
  if (dashed) {
    return (
      <>
        <Line accent dashed points={[a2, b2, c2, e2, a2]} />
        <Line accent dashed points={[b2, b, c, e, e2]} />
        <Line accent dashed points={[c, c2]} />
      </>
    );
  }
  return (
    <>
      <Shape shaded points={[e, c, c2, e2]} />
      <Shape points={[b, c, c2, b2]} />
      <Shape points={[a2, b2, c2, e2]} />
    </>
  );
}

/** Dashed posts between two matching outlines, for a see-through volume. The back corner stays hidden. */
export function Posts({ from, to }: { from: readonly Point[]; to: readonly Point[] }) {
  return (
    <>
      {from.slice(1).map((p, i) => (
        <Line key={i} faint dashed points={[p, to[i + 1]]} />
      ))}
    </>
  );
}

/** A lit point with a leader line to a short label. `by` is the line's offset in drawing units. */
export function Tag({ point, by: [dx, dy], text }: { point: Point; by: readonly [number, number]; text: string }) {
  const [x, y] = at(point).map(Number);
  const left = dx < 0;
  return (
    <g>
      <polyline points={`${x},${y} ${x + dx * 0.6},${y + dy} ${x + dx},${y + dy}`} fill="none" stroke={ACCENT} strokeWidth="0.7" strokeOpacity="0.7" />
      <circle cx={x} cy={y} r="1.9" fill={ACCENT} />
      <text x={x + dx + (left ? -3 : 3)} y={y + dy + 2.4} fontSize="6.8" fill={ACCENT} textAnchor={left ? 'end' : 'start'} className="font-code">
        {text}
      </text>
    </g>
  );
}

/** An envelope lying flat, its flap meeting in the middle. */
export function Envelope({ z, w = 64, d = 44, accent }: { z: number; w?: number; d?: number; accent?: boolean }) {
  const corners = rect(w, d, z);
  return (
    <>
      <Shape accent={accent} points={corners} />
      <Line accent={accent} points={[corners[0], [0, d * 0.08, z], corners[1]]} />
    </>
  );
}

export function Scene({ children }: { children: ReactNode }) {
  return (
    <svg aria-hidden viewBox="-110 -85 220 150" className="iso-in h-full w-full overflow-visible">
      {children}
    </svg>
  );
}
