import { CELL, type Dot, type Valley } from "./valley";

const DOT = "172,214,189";
const LIT = "214,244,225";

/** Each hill takes this long to rise, starting this long after the one behind it, in seconds. */
const RISE = 1.3;
const RISE_GAP = 0.16;
/** The dots light up between these moments. */
const LIGHTS_FROM = 0.55;
const LIGHTS_FOR = 1.7;
/** When the valley has settled and nothing but light moves. */
export const SETTLED = LIGHTS_FROM + LIGHTS_FOR + 0.4;

/** A ring of light: how wide it is, how fast it spreads (px a second) and how long it lasts. */
const RING = 46;
const RING_SPEED = 520;
export const RING_LIFE = 1.8;

export interface Lights {
  plane: { x: number; y: number } | null;
  pointer: { x: number; y: number } | null;
  rings: { x: number; y: number; age: number }[];
}

const clamp = (t: number) => Math.min(1, Math.max(0, t));
const easeOut = (t: number) => 1 - (1 - clamp(t)) ** 4;

function dotAt(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** Draws the hills and their own dots, `age` seconds after the page opened. */
export function drawHills(ctx: CanvasRenderingContext2D, { width, height, layers }: Valley, age: number) {
  ctx.clearRect(0, 0, width, height);
  layers.forEach(({ fill, ridge, dots }, n) => {
    const drop = (1 - easeOut((age - n * RISE_GAP) / RISE)) * height * 0.5;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width; x += 3) ctx.lineTo(x, ridge[Math.floor(x)] + drop);
    ctx.lineTo(width, ridge[Math.floor(width)] + drop);
    ctx.lineTo(width, height);
    ctx.fill();

    for (const dot of dots) {
      const on = clamp((age - LIGHTS_FROM - dot.wake * LIGHTS_FOR) / 0.4);
      if (!on || dot.y + drop > height) continue;
      // A light is a little brighter for a moment as it comes on.
      const flash = on < 1 ? 1 + Math.sin(on * Math.PI) * 0.9 : 1;
      ctx.fillStyle = `rgba(${DOT},${Math.min(1, dot.alpha * on * flash).toFixed(2)})`;
      dotAt(ctx, dot.x, dot.y + drop, dot.r);
    }
  });
}

/** How strongly the plane, the pointer and the rings light one dot. */
function glowOn(dot: Dot, { plane, pointer, rings }: Lights) {
  let glow = 0;
  if (plane) glow += Math.exp(-((dot.x - plane.x) ** 2) / 9000 - (dot.y - plane.y) ** 2 / 26000) * 1.15;
  if (pointer) glow += Math.exp(-((dot.x - pointer.x) ** 2 + (dot.y - pointer.y) ** 2) / 9000) * 0.8;
  for (const ring of rings) {
    const off = Math.hypot(dot.x - ring.x, dot.y - ring.y) - ring.age * RING_SPEED;
    if (Math.abs(off) < RING * 2.5) glow += Math.exp(-((off / RING) ** 2)) * 1.6 * (1 - ring.age / RING_LIFE);
  }
  return glow;
}

/** Brightens the dots near a light, over hills that are already drawn. */
export function drawLights(ctx: CanvasRenderingContext2D, { layers }: Valley, lights: Lights) {
  for (const { dots } of layers) {
    for (const dot of dots) {
      const glow = glowOn(dot, lights);
      if (glow < 0.04) continue;
      ctx.fillStyle = `rgba(${LIT},${Math.min(0.95, glow * (0.22 + dot.alpha * 0.8)).toFixed(2)})`;
      dotAt(ctx, dot.x, dot.y, Math.min(dot.r * (1 + glow * 0.45), CELL / 2));
    }
  }
}
