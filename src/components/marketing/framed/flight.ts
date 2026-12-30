import type { Valley } from "./valley";

/** How far outside the frame the plane starts, and how long its dotted trail is, in pixels. */
const RUN_UP = 60;
const TRAIL = 300;
const TRAIL_GAP = 11;

const PLANE = [
  "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",
  "m21.854 2.147-10.94 10.939",
];

/** The plane's height at every pixel across: it follows the skyline, smoothed, a little above it. */
export function buildFlight({ width, height, layers }: Valley) {
  const skyline = Float32Array.from({ length: Math.ceil(width) + 1 }, (_, x) => Math.min(...layers.map(({ ridge }) => ridge[x])));
  const last = skyline.length - 1;
  const reach = Math.max(50, width * 0.09);
  const clearance = Math.max(34, height * 0.065);
  const heights = skyline.map((_, x) => {
    let sum = 0;
    let weight = 0;
    for (let d = -reach; d <= reach; d += 6) {
      const w = 1 + Math.cos((d / reach) * Math.PI);
      sum += skyline[Math.min(last, Math.max(0, Math.round(x + d)))] * w;
      weight += w;
    }
    return sum / weight - clearance;
  });
  // Outside the frame the path carries on level.
  const heightAt = (x: number) => heights[Math.min(last, Math.max(0, Math.round(x)))];
  return { width, heightAt, small: width < 768 };
}

export type Flight = ReturnType<typeof buildFlight>;

/** Where the plane is after `time` seconds of flying. It crosses, leaves, and comes round again. */
export function planeAt({ width, heightAt, small }: Flight, time: number) {
  const x = ((time * (small ? 62 : 105)) % (width + RUN_UP * 2 + TRAIL)) - RUN_UP;
  return { x, y: heightAt(x) + Math.sin(time * 1.7) * 3 };
}

let planePaths: Path2D[] | null = null;

export function drawPlane(ctx: CanvasRenderingContext2D, { heightAt, small }: Flight, plane: { x: number; y: number }) {
  const scale = small ? 1.25 : 1.9;
  ctx.save();
  // The dots stay where they were dropped, and fade with distance.
  const tail = plane.x - 13 * scale;
  for (let x = Math.floor(tail / TRAIL_GAP) * TRAIL_GAP; x > plane.x - TRAIL; x -= TRAIL_GAP) {
    ctx.fillStyle = `rgba(196,238,212,${(0.6 * (1 - (plane.x - x) / TRAIL)).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(x, heightAt(x), small ? 1.1 : 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  planePaths ??= PLANE.map((d) => new Path2D(d));
  const slope = (heightAt(plane.x + 14) - heightAt(plane.x - 14)) / 28;
  ctx.translate(plane.x, plane.y);
  // The icon points up and to the right, 45 degrees off the path.
  ctx.rotate(Math.atan(slope) + Math.PI / 4);
  ctx.scale(scale, scale);
  ctx.translate(-12.5, -11.5);
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 1.5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const path of planePaths) ctx.stroke(path);
  ctx.restore();
}
