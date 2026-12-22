/**
 * Full-screen light/dark switch animation, drawn with WebGL so it runs on the graphics
 * card and looks the same on every system. One of four effects is picked at random:
 * bubbles, gooey blobs, smoke or a wave. Each covers the screen in the new theme's
 * background, the theme is swapped while it is covered, then the cover fades away.
 *
 * Without WebGL the screen simply fades to the new theme.
 */

// Mirrors --background in index.css (light 0 0% 98%, dark 0 0% 4%).
const LIGHT = [250, 250, 250] as const;
const DARK = [10, 10, 10] as const;

const FADE_MS = 450;
// Most pixels a frame draws; big screens render a little softer instead of stuttering.
const MAX_PIXELS = 2_600_000;

type Rgb = readonly [number, number, number];
type Effect = { ms: number; body: string };

/* ---------------------------------------------------------------- shaders */

const VERTEX = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

// Shared helpers. The hash avoids sin(), which varies between graphics cards.
const COMMON = `
precision highp float;
uniform vec2 u_res;
uniform float u_t;      // progress 0..1
uniform float u_time;   // seconds since start
uniform float u_seed;
uniform vec3 u_to;
uniform vec3 u_from;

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

void emit(vec3 col, float a) { gl_FragColor = vec4(col * a, a); }
`;

/** Solid circles pop up everywhere, grow and merge. */
const bubbles: Effect = {
  ms: 1400,
  body: `
void main() {
  float aspect = u_res.x / u_res.y;
  vec2 p = vec2(gl_FragCoord.x / u_res.y, gl_FragCoord.y / u_res.y);
  float diag = length(vec2(aspect, 1.0));
  float px = 1.5 / u_res.y;
  float grow = 1.0 + 3.0 * smoothstep(0.82, 1.0, u_t); // Late surge so nothing is left uncovered.
  float cover = 0.0;
  for (int i = 0; i < 48; i++) {
    float s = float(i) * 7.13 + u_seed;
    vec2 c = vec2((hash(s + 1.0) * 1.1 - 0.05) * aspect, hash(s + 2.0) * 1.1 - 0.05);
    float delay = hash(s + 3.0) * 0.5;
    float k = clamp((u_t - delay) / (1.0 - delay), 0.0, 1.0);
    if (k <= 0.0) continue;
    float r = k * k * mix(0.03, 0.16, hash(s + 4.0)) * diag * grow;
    cover = max(cover, 1.0 - smoothstep(r - px, r + px, length(p - c)));
  }
  emit(u_to, cover);
}`,
};

/** Drifting blobs that melt into each other like liquid (metaballs). */
const goo: Effect = {
  ms: 1500,
  body: `
void main() {
  float aspect = u_res.x / u_res.y;
  vec2 p = vec2(gl_FragCoord.x / u_res.y, gl_FragCoord.y / u_res.y);
  float diag = length(vec2(aspect, 1.0));
  float grow = 1.0 + 2.5 * smoothstep(0.8, 1.0, u_t);
  float field = 0.0;
  for (int i = 0; i < 22; i++) {
    float s = float(i) * 5.71 + u_seed;
    float delay = hash(s + 1.0) * 0.35;
    float k = clamp((u_t - delay) / (1.0 - delay), 0.0, 1.0);
    if (k <= 0.0) continue;
    vec2 start = vec2(hash(s + 2.0) * aspect, hash(s + 3.0));
    vec2 drift = (vec2(hash(s + 4.0), hash(s + 5.0)) - 0.5) * vec2(0.5 * aspect, 0.5);
    float r = k * mix(0.05, 0.12, hash(s + 6.0)) * diag * grow;
    vec2 d = p - (start + drift * k);
    field += r * r / max(dot(d, d), 1e-6);
  }
  emit(u_to, smoothstep(0.97, 1.03, field));
}`,
};

/** Smoke billows out from one spot, swirling as it spreads, until it fills the screen. */
const smoke: Effect = {
  ms: 1800,
  body: `
void main() {
  float aspect = u_res.x / u_res.y;
  vec2 p = vec2(gl_FragCoord.x / u_res.y, gl_FragCoord.y / u_res.y);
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
  emit(u_to, max(density, smoothstep(0.85, 1.0, u_t)));
}`,
};

/** A wavy liquid edge sweeps up the screen, a grey band leading, spray off the crest. */
const wave: Effect = {
  ms: 1250,
  body: `
const float AMP = 0.045;
const float BAND = 0.09;

float crest(float x, float t, float shift) {
  float ph = hash(u_seed) * 6.2831;
  return AMP * (sin(x * 7.0 + ph + t * 6.0 + shift) + 0.6 * sin(x * 13.0 - t * 9.0 + shift * 2.0));
}

float frontAt(float t) {
  float e = t < 0.5 ? 2.0 * t * t : 1.0 - pow(-2.0 * t + 2.0, 2.0) / 2.0;
  return -AMP * 2.0 - BAND + e * (1.0 + AMP * 4.0 + BAND * 2.2);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / u_res.y;
  float px = 1.5 / u_res.y;
  vec3 grey = (u_to + u_from) * 0.5;

  float front = frontAt(u_t);
  float liquid = 1.0 - smoothstep(-px, px, uv.y - (front + crest(uv.x, u_t, 0.0)));
  float band = 1.0 - smoothstep(-px, px, uv.y - (front + BAND + crest(uv.x, u_t, 1.7)));

  // Spray: droplets thrown up from the grey crest, falling back under gravity.
  float drop = 0.0;
  for (int i = 0; i < 90; i++) {
    float s = float(i) * 3.37 + u_seed;
    float born = hash(s + 1.0) * 0.85;
    float age = u_t - born;
    if (age <= 0.0 || age > 0.35) continue;
    float x0 = hash(s + 2.0);
    float y0 = frontAt(born) + BAND + crest(x0, born, 1.7);
    vec2 pos = vec2(x0 + (hash(s + 3.0) - 0.5) * 0.2 * age, y0 + mix(0.4, 1.1, hash(s + 4.0)) * age - 1.6 * age * age);
    float r = mix(1.5, 6.0, hash(s + 5.0)) / u_res.y * (1.0 - age / 0.35);
    vec2 d = (uv - pos) * vec2(aspect, 1.0);
    drop = max(drop, 1.0 - smoothstep(r - px, r + px, length(d)));
  }

  vec3 col = mix(grey, u_to, liquid);
  emit(col, max(max(liquid, band), drop));
}`,
};

const EFFECTS = [bubbles, goo, smoke, wave];

/* ---------------------------------------------------------------- runner */

let running: (() => void) | null = null;

const css = (c: Rgb) => `rgb(${c[0]}, ${c[1]}, ${c[2]})`;

function overlay(tag: "canvas" | "div", color: Rgb) {
  const el = document.createElement(tag);
  el.setAttribute("aria-hidden", "true");
  el.style.cssText = `position:fixed;inset:0;width:100vw;height:100vh;z-index:2147483647;pointer-events:none;transition:opacity ${FADE_MS}ms ease`;
  if (tag === "div") el.style.background = css(color);
  return el;
}

/** Fades out and removes the cover, unless a newer switch has taken over. */
function reveal(el: HTMLElement, done: () => void, finish: () => void) {
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      el.style.opacity = "0";
      window.setTimeout(() => {
        if (running === finish) {
          el.remove();
          done();
          running = null;
        }
      }, FADE_MS);
    }),
  );
}

function compile(gl: WebGLRenderingContext, body: string): WebGLProgram | null {
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = shader(gl.VERTEX_SHADER, VERTEX);
  const fs = shader(gl.FRAGMENT_SHADER, COMMON + body);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/** No WebGL: a plain fade to the new theme. */
function fallback(to: Rgb, swap: () => void) {
  const el = overlay("div", to);
  el.style.opacity = "0";
  document.body.appendChild(el);

  let swapped = false;
  const swapOnce = () => {
    if (!swapped) {
      swapped = true;
      swap();
    }
  };
  const finish = () => {
    swapOnce();
    el.remove();
    running = null;
  };
  running = finish;

  requestAnimationFrame(() => {
    el.style.opacity = "1";
    window.setTimeout(() => {
      if (running !== finish) return;
      swapOnce();
      reveal(el, () => {}, finish);
    }, FADE_MS);
  });
}

/**
 * Plays a random effect towards the given theme and calls `swap` once the screen is
 * covered.
 */
export function playThemeTransition(toDark: boolean, swap: () => void) {
  running?.(); // A click mid-animation finishes the previous one at once.

  const to = toDark ? DARK : LIGHT;
  const from = toDark ? LIGHT : DARK;

  const canvas = overlay("canvas", to) as HTMLCanvasElement;
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false });
  const effect = EFFECTS[Math.floor(Math.random() * EFFECTS.length)];
  const program = gl && compile(gl, effect.body);
  if (!gl || !program) {
    fallback(to, swap);
    return;
  }

  const w = window.innerWidth;
  const h = window.innerHeight;
  const scale = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(MAX_PIXELS / (w * h)));
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  gl.viewport(0, 0, canvas.width, canvas.height);

  // One triangle that covers the whole screen.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.useProgram(program);
  const pos = gl.getAttribLocation(program, "a_pos");
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

  const u = (name: string) => gl.getUniformLocation(program, name);
  const uT = u("u_t");
  const uTime = u("u_time");
  gl.uniform2f(u("u_res"), canvas.width, canvas.height);
  gl.uniform1f(u("u_seed"), Math.floor(Math.random() * 1000));
  gl.uniform3f(u("u_to"), to[0] / 255, to[1] / 255, to[2] / 255);
  gl.uniform3f(u("u_from"), from[0] / 255, from[1] / 255, from[2] / 255);
  gl.clearColor(0, 0, 0, 0);

  document.body.appendChild(canvas);

  let frame = 0;
  let swapped = false;
  const start = performance.now();

  const release = () => gl.getExtension("WEBGL_lose_context")?.loseContext();

  const cover = () => {
    gl.clearColor(to[0] / 255, to[1] / 255, to[2] / 255, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (!swapped) {
      swapped = true;
      swap();
    }
  };

  const finish = () => {
    cancelAnimationFrame(frame);
    cover();
    canvas.remove();
    release();
    running = null;
  };
  running = finish;

  const tick = (now: number) => {
    const elapsed = now - start;
    const t = Math.min(1, elapsed / effect.ms);
    if (t < 1) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uT, t);
      gl.uniform1f(uTime, elapsed / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      frame = requestAnimationFrame(tick);
      return;
    }
    cover();
    reveal(canvas, release, finish);
  };
  frame = requestAnimationFrame(tick);
}
