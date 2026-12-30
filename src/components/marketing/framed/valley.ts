/** The dotted valley behind the framed hero: hills that rise at both sides and dip in the middle. */

export const CELL = 7;
/** Hills are drawn against at least this width, so phones see part of the valley, not a squashed one. */
const MIN_SPAN = 1000;

interface Layer {
  /** Height of the ridge in the middle and at the sides, as a fraction of the scene (0 is the top). */
  middle: number;
  sides: number;
  fill: string;
  /** How bright this layer's dots are. */
  light: number;
  /** How far down from the ridge the light reaches, as a fraction of the scene. */
  reach: number;
  /** Peaks: [height, how many across, offset]. */
  peaks: [number, number, number][];
}

/** Back to front. Nearer hills are darker, like a valley at dusk. */
const LAYERS: Layer[] = [
  { middle: 0.76, sides: 0.5, fill: "#123a2a", light: 0.46, reach: 0.2, peaks: [[0.1, 2.6, 0.3], [0.03, 5.7, 0.1]] },
  { middle: 0.84, sides: 0.62, fill: "#0e3023", light: 0.5, reach: 0.17, peaks: [[0.075, 2.1, 0.75], [0.02, 4.9, 0.6]] },
  { middle: 0.91, sides: 0.75, fill: "#0a251a", light: 0.7, reach: 0.15, peaks: [[0.055, 1.7, 0.2], [0.014, 4.3, 0.4]] },
  { middle: 0.97, sides: 0.88, fill: "#071a12", light: 0.5, reach: 0.1, peaks: [[0.035, 1.3, 0.65], [0.008, 3.9, 0.9]] },
];

export interface Dot {
  x: number;
  y: number;
  r: number;
  alpha: number;
  /** When it lights up as the page opens, 0 to 1. Scattered, like windows at dusk. */
  wake: number;
}

export interface Valley {
  width: number;
  height: number;
  layers: { fill: string; ridge: Float32Array; dots: Dot[] }[];
}

/** A fixed random number from 0 to 1 for a spot. */
const scatter = (x: number, y: number) => {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
};

/** 0 at the foot of a hill, 1 at the top, rounded at both. */
const peak = (t: number) => 0.5 + 0.5 * Math.cos(t * Math.PI * 2);

function ridgeAt(layer: Layer, u: number, h: number) {
  const side = Math.abs(2 * u - 1) ** 1.6;
  let y = layer.middle + (layer.sides - layer.middle) * side;
  for (const [height, count, offset] of layer.peaks) y -= height * (peak(u * count + offset) - 0.5);
  return y * h;
}

export function buildValley(width: number, height: number): Valley {
  const span = Math.max(width, MIN_SPAN);
  const left = (span - width) / 2;
  const ridges = LAYERS.map((layer) => Float32Array.from({ length: Math.ceil(width) + 2 }, (_, x) => ridgeAt(layer, (x + left) / span, height)));

  const layers = LAYERS.map((layer, n) => {
    const ridge = ridges[n];
    const dots: Dot[] = [];
    for (let row = Math.floor((height * 0.35) / CELL); row * CELL < height; row++) {
      const y = row * CELL + CELL / 2;
      for (let x = row % 2 ? CELL : CELL / 2; x < width; x += CELL) {
        const i = Math.floor(x);
        const depth = y - ridge[i];
        // Skip sky, and anything a nearer hill covers.
        if (depth < 2 || ridges.slice(n + 1).some((front) => y > front[i])) continue;
        // Light comes from the upper left, so slopes that rise to the right catch it.
        const a = Math.max(i - 20, 0);
        const b = Math.min(i + 20, ridge.length - 1);
        const slope = (ridge[b] - ridge[a]) / (b - a);
        const sunny = 0.62 - 0.38 * Math.tanh(slope * 3);
        const folds = 0.9 + 0.1 * Math.sin(x * 0.02 + depth * 0.05 + n * 2);
        const v = Math.max(0, 1 - depth / (layer.reach * height)) * sunny * folds;
        if (v > 0.06) dots.push({ x, y, r: (CELL / 2) * 0.86 * Math.sqrt(v), alpha: layer.light * (0.25 + 0.75 * v), wake: scatter(x, y) });
      }
    }
    return { fill: layer.fill, ridge, dots };
  });
  return { width, height, layers };
}
