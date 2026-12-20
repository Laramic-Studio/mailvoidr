import { CARD_RADIUS } from "./FlowCard";

export type Box = { x: number; y: number; w: number; h: number };
type Pt = [number, number];
type Span = [number, number];
/** One path through the cards, with the stretch of it that runs along each card. */
export type Lane = { d: string; marks: { request: Span; branch: Span; chat: Span } };

/** Polyline with rounded corners, as an SVG path. */
export function roundedPath(pts: Pt[], r: number) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1];
    const [x, y] = pts[i];
    const [nx, ny] = pts[i + 1];
    const li = Math.hypot(x - px, y - py);
    const lo = Math.hypot(nx - x, ny - y);
    if (!li || !lo) continue;
    const ix = (x - px) / li, iy = (y - py) / li, ox = (nx - x) / lo, oy = (ny - y) / lo;
    if (Math.abs(ix - ox) < 1e-6 && Math.abs(iy - oy) < 1e-6) {
      d += ` L${x},${y}`;
      continue;
    }
    const rr = Math.min(r, li / 2, lo / 2);
    d += ` L${x - ix * rr},${y - iy * rr} Q${x},${y} ${x + ox * rr},${y + oy * rr}`;
  }
  const [lx, ly] = pts[pts.length - 1];
  return `${d} L${lx},${ly}`;
}

/** Top to bottom: along the request card's edge, a branch card's edge, then the chat card's edge. */
function downward(R: Box, B: Box, C: Box, side: -1 | 1): Pt[] {
  const edge = (b: Box) => (side < 0 ? b.x : b.x + b.w);
  const bot = (b: Box) => b.y + b.h;
  const mid = (b: Box) => b.x + b.w / 2;
  const m1 = (bot(R) + B.y) / 2;
  const m2 = (bot(B) + C.y) / 2;
  const around = (b: Box): Pt[] => [[mid(b), b.y], [edge(b), b.y], [edge(b), bot(b)], [mid(b), bot(b)]];
  return [...around(R), [mid(R), m1], [mid(B), m1], ...around(B), [mid(B), m2], [mid(C), m2], ...around(C)];
}

const flip = (b: Box): Box => ({ x: b.y, y: b.x, w: b.h, h: b.w });

/** The same route, sideways when the cards sit in a row. */
function lanePoints(R: Box, B: Box, C: Box, side: -1 | 1): Pt[] {
  const inRow = B.x > R.x + R.w;
  if (!inRow) return downward(R, B, C, side);
  return downward(flip(R), flip(B), flip(C), side).map(([x, y]): Pt => [y, x]);
}

/** Builds a lane. `length` measures an SVG path. */
export function buildLane(R: Box, B: Box, C: Box, side: -1 | 1, length: (d: string) => number): Lane {
  const pts = lanePoints(R, B, C, side);
  const at = (i: number) => length(roundedPath(pts.slice(0, i + 1), CARD_RADIUS));
  return { d: roundedPath(pts, CARD_RADIUS), marks: { request: [0, at(3)], branch: [at(6), at(9)], chat: [at(12), at(15)] } };
}
