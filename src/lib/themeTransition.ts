/**
 * Light/dark switch animation. The browser keeps a picture of the page in the old theme
 * (View Transitions API) and the real page, already in the new theme, shows through a
 * growing shape on top of it. Text and buttons stay where they are and only change colour
 * as the edge passes. One of four shapes is picked at random: bubbles, gooey blobs, smoke
 * or a wave.
 *
 * Browsers without view transitions switch at once. The matching CSS is in index.css.
 */
import { flushSync } from "react-dom";

// Lets the theme menu close first, so it is not caught in the picture of the old page.
const MENU_CLOSE_MS = 170;

const BAND_NAME = "theme-band";

type Size = { w: number; h: number };
type Frame = {
  /** Where the new page shows. */
  page: Keyframe;
  /** Clip path of the half-tone band that leads the wave. */
  band?: string;
};
type Effect = { ms: number; frame: (t: number, size: Size) => Frame };

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const smoothstep = (a: number, b: number, n: number) => {
  const k = clamp01((n - a) / (b - a));
  return k * k * (3 - 2 * k);
};
const randoms = (count: number) => Array.from({ length: count }, () => Math.random());
const px = (n: number) => n.toFixed(1);
const clip = (path: string) => `path("${path || "M0 0Z"}")`;

const circle = (x: number, y: number, r: number) =>
  `M${px(x - r)} ${px(y)}a${px(r)} ${px(r)} 0 1 1 ${px(r * 2)} 0a${px(r)} ${px(r)} 0 1 1 ${px(-r * 2)} 0Z`;

/* ---------------------------------------------------------------- shapes */

/** Circles pop up everywhere, grow and merge. */
function bubbles(): Effect {
  const items = Array.from({ length: 48 }, () => randoms(4));
  return {
    ms: 1400,
    frame(t, { w, h }) {
      const diag = Math.hypot(w, h);
      const grow = 1 + 3 * smoothstep(0.82, 1, t); // Late surge so nothing is left uncovered.
      let path = "";
      for (const [x, y, wait, size] of items) {
        const delay = wait * 0.5;
        const k = clamp01((t - delay) / (1 - delay));
        const r = k * k * mix(0.03, 0.16, size) * diag * grow;
        if (r > 0.1) path += circle((x * 1.1 - 0.05) * w, (y * 1.1 - 0.05) * h, r);
      }
      return { page: { clipPath: clip(path) } };
    },
  };
}

/** Drifting blobs that melt into each other like liquid (metaballs). */
function goo(): Effect {
  const items = Array.from({ length: 22 }, () => randoms(6));
  return {
    ms: 1500,
    frame(t, { w, h }) {
      const diag = Math.hypot(w, h);
      const grow = 1 + 2.5 * smoothstep(0.8, 1, t);
      const balls: { x: number; y: number; rr: number }[] = [];
      for (const [wait, x, y, dx, dy, size] of items) {
        const delay = wait * 0.35;
        const k = clamp01((t - delay) / (1 - delay));
        if (k <= 0) continue;
        const r = k * mix(0.05, 0.12, size) * diag * grow;
        balls.push({ x: (x + (dx - 0.5) * 0.5 * k) * w, y: (y + (dy - 0.5) * 0.5 * k) * h, rr: r * r });
      }
      const level = (x: number, y: number) => {
        let sum = 0;
        for (const b of balls) sum += b.rr / Math.max((x - b.x) ** 2 + (y - b.y) ** 2, 1e-3);
        return 1 / Math.sqrt(sum); // Close to a plain distance, which keeps small blobs round.
      };
      return { page: { clipPath: clip(outline(level, { w, h }, Math.max(w, h) / 130)) } };
    },
  };
}

/** Traces the edge of the area where `level` is below 1 (marching squares). */
function outline(level: (x: number, y: number) => number, { w, h }: Size, cell: number): string {
  const cols = Math.ceil(w / cell) + 3;
  const rows = Math.ceil(h / cell) + 3;
  // The outermost points sit off screen and count as empty, so every outline closes.
  const grid = new Float32Array(cols * rows).fill(1000);
  for (let r = 1; r < rows - 1; r++) {
    for (let c = 1; c < cols - 1; c++) grid[r * cols + c] = level((c - 1) * cell, (r - 1) * cell);
  }

  // Each crossed grid edge has an id: its first point times two, plus one if it is vertical.
  const next = new Map<number, number>();
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const i = r * cols + c;
      const corners = [grid[i] < 1, grid[i + 1] < 1, grid[i + cols + 1] < 1, grid[i + cols] < 1];
      if (corners.every((inside) => inside === corners[0])) continue;
      const edges = [i * 2, (i + 1) * 2 + 1, (i + cols) * 2, i * 2 + 1]; // top, right, bottom, left
      // Clockwise, link each edge that enters the shape to the following one that leaves it.
      for (let e = 0; e < 4; e++) {
        if (corners[e] || !corners[(e + 1) % 4]) continue;
        let out = (e + 1) % 4;
        while (corners[(out + 1) % 4]) out = (out + 1) % 4;
        next.set(edges[out], edges[e]);
      }
    }
  }

  const point = (edge: number) => {
    const a = edge >> 1;
    const vertical = edge & 1;
    const b = a + (vertical ? cols : 1);
    const k = (1 - grid[a]) / (grid[b] - grid[a]);
    const x = ((a % cols) - 1 + (vertical ? 0 : k)) * cell;
    const y = (Math.floor(a / cols) - 1 + (vertical ? k : 0)) * cell;
    return [x, y];
  };
  const middle = (a: number[], b: number[]) => `${px((a[0] + b[0]) / 2)} ${px((a[1] + b[1]) / 2)}`;

  let path = "";
  while (next.size) {
    let edge: number | undefined = next.keys().next().value;
    const loop: number[][] = [];
    while (edge !== undefined) {
      const following = next.get(edge);
      if (following === undefined) break;
      loop.push(point(edge));
      next.delete(edge);
      edge = following;
    }
    // Curves through the midpoints round off the corners.
    path += `M${middle(loop[loop.length - 1], loop[0])}`;
    loop.forEach((p, i) => {
      path += `Q${px(p[0])} ${px(p[1])} ${middle(p, loop[(i + 1) % loop.length])}`;
    });
    path += "Z";
  }
  return path;
}

/** A wavy liquid edge sweeps up the screen, a half-tone band leading, spray off the crest. */
function wave(): Effect {
  const AMP = 0.045;
  const BAND = 0.09;
  const phase = Math.random() * Math.PI * 2;
  const drops = Array.from({ length: 90 }, () => randoms(5));

  // Heights are fractions of the screen, measured from the bottom.
  const crest = (x: number, t: number, shift: number) =>
    AMP * (Math.sin(x * 7 + phase + t * 6 + shift) + 0.6 * Math.sin(x * 13 - t * 9 + shift * 2));
  const front = (t: number) => {
    const e = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
    return -AMP * 2 - BAND + e * (1 + AMP * 4 + BAND * 2.2);
  };

  return {
    ms: 1250,
    frame(t, { w, h }) {
      const steps = Math.ceil(w / 12);
      const base = front(t);
      const liquid: string[] = [];
      const lead: string[] = [];
      for (let i = 0; i <= steps; i++) {
        const x = i / steps;
        const low = base + crest(x, t, 0);
        const high = Math.max(low, base + BAND + crest(x, t, 1.7));
        liquid.push(`${px(x * w)} ${px((1 - low) * h)}`);
        lead.push(`${px(x * w)} ${px((1 - high) * h)}`);
      }

      // Droplets thrown up from the band, falling back under gravity.
      let spray = "";
      for (const [wait, x0, dx, speed, size] of drops) {
        const born = wait * 0.85;
        const age = t - born;
        if (age <= 0 || age > 0.35) continue;
        const y = front(born) + BAND + crest(x0, born, 1.7) + mix(0.4, 1.1, speed) * age - 1.6 * age * age;
        const r = mix(1, 4, size) * (1 - age / 0.35);
        // Those still inside the liquid are hidden by it.
        if (y > base + crest(x0, t, 0)) spray += circle((x0 + (dx - 0.5) * 0.2 * age) * w, (1 - y) * h, r);
      }

      return {
        page: { clipPath: clip(`M${liquid.join("L")}L${w} ${h + 200}L0 ${h + 200}Z`) },
        band: clip(`M${lead.join("L")}L${liquid.reverse().join("L")}Z${spray}`),
      };
    },
  };
}

/* ---------------------------------------------------------------- smoke */

const VERTEX = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

// The hash avoids sin(), which varies between graphics cards.
const SMOKE = `
precision highp float;
uniform vec2 u_origin; // corner of this frame in the sheet
uniform vec2 u_res;
uniform float u_t;      // progress 0..1
uniform float u_time;   // seconds since start
uniform float u_seed;

float hash(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash2(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), u.x),
             mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; }
  return v;
}

void main() {
  vec2 frag = gl_FragCoord.xy - u_origin;
  float aspect = u_res.x / u_res.y;
  vec2 p = frag / u_res.y;
  float diag = length(vec2(aspect, 1.0));
  vec2 origin = vec2(mix(0.25, 0.75, hash(u_seed + 1.0)) * aspect, mix(0.15, 0.65, hash(u_seed + 2.0)));

  float ease = u_t * u_t * (3.0 - 2.0 * u_t);
  float reach = ease * 1.35 * diag;

  // Domain-warped noise, drifting upward over time: the swirl.
  vec2 q = p * 2.2 + u_seed;
  vec2 warp = vec2(fbm(q + vec2(0.0, -u_time * 0.35)), fbm(q + vec2(5.2, 1.3) - u_time * 0.2));
  float n = fbm(q + warp * 1.6 + vec2(0.0, -u_time * 0.45));

  float d = length((p - origin) * vec2(1.0, 0.9));
  float front = (reach - d) / (0.3 * diag) + (n - 0.5) * 1.4;
  float density = smoothstep(0.0, 0.7, front) * mix(0.72, 1.0, smoothstep(0.25, 0.75, n + front * 0.25));
  gl_FragColor = vec4(max(density, smoothstep(0.85, 1.0, u_t)));
}`;

const SMOKE_MS = 1800;
const SHEET_COLS = 9;
const SHEET_ROWS = 8;
const CELL_PIXELS = 24_000; // Smoke is soft, so small frames stretched to the screen look the same.
const GUTTER = 2; // Keeps neighbouring frames from bleeding in at the edges.

/**
 * Smoke billows out from one spot, swirling as it spreads. A page can't be masked by a live
 * canvas, so the graphics card first draws every frame onto one sheet, and the mask then
 * steps through it. Resolves to null without WebGL.
 */
async function smoke(): Promise<(Effect & { release: () => void }) | null> {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
  const program = gl && compile(gl);
  if (!gl || !program) return null;

  const aspect = window.innerWidth / window.innerHeight;
  const cw = Math.round(Math.sqrt(CELL_PIXELS * aspect));
  const ch = Math.round(cw / aspect);
  canvas.width = cw * SHEET_COLS;
  canvas.height = ch * SHEET_ROWS;

  // One triangle that covers the whole frame.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.useProgram(program);
  const pos = gl.getAttribLocation(program, "a_pos");
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

  const u = (name: string) => gl.getUniformLocation(program, name);
  const [uOrigin, uT, uTime] = [u("u_origin"), u("u_t"), u("u_time")];
  gl.uniform2f(u("u_res"), cw, ch);
  gl.uniform1f(u("u_seed"), Math.floor(Math.random() * 1000));

  const count = SHEET_COLS * SHEET_ROWS;
  for (let i = 0; i < count; i++) {
    const x = (i % SHEET_COLS) * cw;
    const y = (SHEET_ROWS - 1 - Math.floor(i / SHEET_COLS)) * ch; // WebGL counts from the bottom.
    const t = i / (count - 1);
    gl.viewport(x, y, cw, ch);
    gl.uniform2f(uOrigin, x, y);
    gl.uniform1f(uT, t);
    gl.uniform1f(uTime, (t * SMOKE_MS) / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  if (!blob) return null;

  const url = URL.createObjectURL(blob);
  const image = new Image(); // Loaded up front so the first frame is ready.
  image.src = url;
  await image.decode().catch(() => {});

  return {
    ms: SMOKE_MS,
    release: () => URL.revokeObjectURL(url),
    frame(t, { w, h }) {
      const i = Math.min(count - 1, Math.floor(t * count));
      const sx = w / (cw - GUTTER * 2);
      const sy = h / (ch - GUTTER * 2);
      const x = -((i % SHEET_COLS) * cw + GUTTER) * sx;
      const y = -(Math.floor(i / SHEET_COLS) * ch + GUTTER) * sy;
      return {
        page: {
          maskImage: `url("${url}")`,
          maskRepeat: "no-repeat",
          maskSize: `${px(canvas.width * sx)}px ${px(canvas.height * sy)}px`,
          maskPosition: `${px(x)}px ${px(y)}px`,
        },
      };
    },
  };
}

function compile(gl: WebGLRenderingContext): WebGLProgram | null {
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = shader(gl.VERTEX_SHADER, VERTEX);
  const fs = shader(gl.FRAGMENT_SHADER, SMOKE);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/* ---------------------------------------------------------------- runner */

const SHAPES = [bubbles, goo, smoke, wave];

let latest = 0;
let active: ViewTransition | null = null;

/** The old and new page pictures can be taller than the window on phones. */
function pictureSize(): Size {
  const style = getComputedStyle(document.documentElement, "::view-transition-new(root)");
  return {
    w: parseFloat(style.width) || window.innerWidth,
    h: parseFloat(style.height) || window.innerHeight,
  };
}

/** Plays a frame function on one layer of the transition until the effect ends. */
function animateLayer(layer: string, ms: number, frameAt: (t: number) => Keyframe) {
  const still = (t: number) => {
    const frame = frameAt(t);
    return [frame, frame];
  };
  // The transition lasts as long as this animation does.
  const animation = document.documentElement.animate(still(0), { duration: ms, fill: "both", pseudoElement: layer });
  const tick = () => {
    if (animation.playState !== "running") return;
    const t = clamp01(Number(animation.currentTime ?? 0) / ms);
    (animation.effect as KeyframeEffect).setKeyframes(still(t));
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return animation;
}

/** Switches the theme with `swap`, revealing the new page through a random shape. */
export async function playThemeTransition(swap: () => void) {
  if (typeof document.startViewTransition !== "function") {
    swap();
    return;
  }

  const turn = ++latest;
  active?.skipTransition(); // A click mid-animation finishes the previous one at once.

  const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
  const [made] = await Promise.all([
    Promise.resolve(shape()).catch(() => null),
    new Promise((resolve) => window.setTimeout(resolve, MENU_CLOSE_MS)),
  ]);
  const effect: Effect & { release?: () => void } = made ?? bubbles();
  if (turn !== latest) {
    effect.release?.(); // A newer choice was made while this one was getting ready.
    return;
  }

  // Gives the wave's band a layer of its own; index.css stretches it over the screen.
  const band = document.createElement("span");
  band.setAttribute("aria-hidden", "true");
  band.style.cssText = `position:fixed;top:0;left:0;width:1px;height:1px;pointer-events:none;view-transition-name:${BAND_NAME}`;

  const transition = document.startViewTransition(() => {
    flushSync(swap);
    document.body.appendChild(band);
  });
  active = transition;
  const animations: Animation[] = [];

  try {
    await transition.ready;
    const size = pictureSize();
    animations.push(animateLayer("::view-transition-new(root)", effect.ms, (t) => effect.frame(t, size).page));
    if (effect.frame(0, size).band) {
      animations.push(
        animateLayer(`::view-transition-group(${BAND_NAME})`, effect.ms, (t) => ({
          clipPath: effect.frame(t, size).band ?? "none",
        })),
      );
    }
  } catch {
    // Skipped (hidden tab or a newer switch): the theme has still changed.
  }
  await transition.finished.catch(() => {});
  // A finished animation would otherwise hold its last shape over the next switch.
  animations.forEach((animation) => animation.cancel());
  band.remove();
  effect.release?.();
  if (active === transition) active = null;
}
