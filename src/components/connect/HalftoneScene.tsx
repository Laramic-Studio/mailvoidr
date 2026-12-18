import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

/**
 * A dotted (halftone) landscape for the bottom of the connect page, Mailvoidr's
 * own take on the look: rolling hills with a mailbox, a paper plane taking off
 * from it, and envelopes flying over.
 *
 * The scene is painted once to a hidden canvas (red channel = grey level,
 * green channel = green accent), then sampled on a staggered grid and redrawn
 * as round dots. Repaints only on resize.
 */

const CELL = 6;
/** Where the trail ends and the plane sits, as a fraction of the scene. */
const PLANE_X = 0.8;
const PLANE_Y = 0.2;
const DOT_WHITE = [250, 250, 250];
const DOT_GREEN = [52, 211, 133]; // ≈ hsl(151 60% 53%)

function grey(o: CanvasRenderingContext2D, v: number) {
  const c = Math.round(v * 255);
  o.fillStyle = `rgb(${c},0,0)`;
  o.strokeStyle = `rgb(${c},0,0)`;
}

function accent(o: CanvasRenderingContext2D, v = 1) {
  const c = Math.round(v * 255);
  o.fillStyle = `rgb(0,${c},0)`;
  o.strokeStyle = `rgb(0,${c},0)`;
}

/** A hill line: a few sine waves on top of a baseline, filled to the bottom. */
function hills(o: CanvasRenderingContext2D, w: number, h: number, base: number, waves: [number, number, number][]) {
  o.beginPath();
  o.moveTo(0, h);
  for (let x = 0; x <= w; x += 4) {
    let y = base;
    for (const [amp, len, phase] of waves) y += amp * Math.sin((x / len) * Math.PI * 2 + phase);
    o.lineTo(x, y);
  }
  o.lineTo(w, h);
  o.closePath();
  o.fill();
}

function hillY(x: number, base: number, waves: [number, number, number][]) {
  let y = base;
  for (const [amp, len, phase] of waves) y += amp * Math.sin((x / len) * Math.PI * 2 + phase);
  return y;
}

function paintScene(o: CanvasRenderingContext2D, w: number, h: number, hillsOnly = false) {
  o.fillStyle = '#000';
  o.fillRect(0, 0, w, h);
  o.lineCap = 'round';

  // Three layers of hills, nearer = brighter.
  const far: [number, number, number][] = [[14, 520, 0.4], [8, 210, 1.7]];
  const mid: [number, number, number][] = [[18, 680, 2.1], [7, 160, 0.3]];
  const near: [number, number, number][] = [[16, 900, 4.2], [5, 230, 1.1]];
  grey(o, 0.22);
  hills(o, w, h, h * 0.6, far);
  grey(o, 0.46);
  hills(o, w, h, h * 0.74, mid);
  grey(o, 0.78);
  hills(o, w, h, h * 0.88, near);

  if (hillsOnly) return;

  // A mailbox on the near hill, flag up in green.
  const mx = w * 0.18;
  const ground = hillY(mx, h * 0.88, near);
  const post = Math.max(34, h * 0.17);
  grey(o, 1);
  o.fillRect(mx - 3, ground - post, 6, post);
  const bw = Math.max(40, h * 0.16);
  const bh = bw * 0.62;
  o.beginPath();
  o.roundRect(mx - bw / 2, ground - post - bh, bw, bh, [bh / 2, bh / 2, 3, 3]);
  o.fill();
  accent(o);
  o.fillRect(mx + bw / 2 - 5, ground - post - bh - 12, 4, 16);
  o.fillRect(mx + bw / 2 - 5, ground - post - bh - 12, 12, 6);

  // A dotted trail from the mailbox, climbing up and to the right. The paper
  // plane at its end is an SVG on top (PLANE_X / PLANE_Y), so it stays crisp.
  const sx = mx + bw / 2 + 6;
  const sy = ground - post - bh * 0.6;
  const ex = w * PLANE_X;
  const ey = h * PLANE_Y;
  const c1x = w * 0.4;
  const c1y = sy + h * 0.06;
  const c2x = w * 0.66;
  const c2y = h * 0.36;
  grey(o, 0.55);
  o.lineWidth = 3;
  o.setLineDash([2, 12]);
  o.beginPath();
  o.moveTo(sx, sy);
  o.bezierCurveTo(c1x, c1y, c2x, c2y, ex, ey);
  o.stroke();
  o.setLineDash([]);

}

function renderDots(canvas: HTMLCanvasElement, hillsOnly = false, ink: readonly number[] = DOT_WHITE) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  // Paint at 2x, then shrink to one pixel per dot: the browser averages each
  // cell, so thin lines and edges come out as smaller dots instead of gaps.
  const SS = 2;
  const off = document.createElement('canvas');
  off.width = w * SS;
  off.height = h * SS;
  const o = off.getContext('2d');
  if (!o) return;
  o.scale(SS, SS);
  paintScene(o, w, h, hillsOnly);

  const cols = Math.ceil(w / CELL);
  const rows = Math.ceil(h / CELL);
  const small = document.createElement('canvas');
  small.width = cols;
  small.height = rows;
  const sm = small.getContext('2d', { willReadFrequently: true });
  if (!sm) return;
  sm.imageSmoothingEnabled = true;
  sm.imageSmoothingQuality = 'high';
  sm.drawImage(off, 0, 0, cols, rows);
  const data = sm.getImageData(0, 0, cols, rows).data;

  for (let row = 0; row < rows; row++) {
    const y = row * CELL + CELL / 2;
    const shift = row % 2 ? CELL / 2 : 0;
    for (let col = 0; col < cols; col++) {
      const x = col * CELL + CELL / 2 + shift;
      const i = (row * cols + col) * 4;
      const g = data[i] / 255;
      const a = data[i + 1] / 255;
      const v = Math.max(g, a);
      if (v < 0.05) continue;

      const [cr, cg, cb] = a > g ? DOT_GREEN : ink;
      const alpha = a > g ? 0.25 + 0.55 * a : 0.12 + 0.5 * g;
      ctx.fillStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, (CELL / 2) * 0.95 * Math.sqrt(v), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** One envelope drawn in dots (round caps on a near-zero dash). */
function DottedEnvelope({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 34 22" className={className} style={style} aria-hidden>
      <g fill="none" stroke="rgba(250,250,250,0.7)" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="0.01 4.2">
        <rect x="2" y="2" width="30" height="18" rx="2" />
        <path d="M2.5 3 L17 13 L31.5 3" />
      </g>
    </svg>
  );
}

/** The paper plane, in dotted green, pointing up and to the right. */
function DottedPlane() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="mv-plane absolute w-14 md:w-16"
      style={{ left: `${PLANE_X * 100}%`, top: `${PLANE_Y * 100}%` }}
      aria-hidden
    >
      <g fill="none" stroke="rgb(52,211,133)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"
          strokeDasharray="0.01 1.9"
        />
        <path d="m21.854 2.147-10.94 10.939" strokeOpacity="0.55" strokeDasharray="0.01 1.9" />
      </g>
    </svg>
  );
}

/** `hillsOnly` leaves out the mailbox, its trail and the plane (the footer draws the wordmark there). */
export function HalftoneScene({
  className,
  hillsOnly = false,
  fadeClass = "from-black",
  ink,
}: {
  /** RGB of the grey dots. Defaults to white (for dark backgrounds). */
  ink?: readonly [number, number, number];
  className?: string;
  hillsOnly?: boolean;
  /** Tailwind `from-*` colour the top edge fades from: the background behind the scene. */
  fadeClass?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderDots(canvas, hillsOnly, ink);
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => renderDots(canvas, hillsOnly, ink));
    });
    observer.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [hillsOnly, ink]);

  return (
    <div className={cn('relative overflow-hidden', className)} aria-hidden>
      <style>{`
        @keyframes mv-fly { from { transform: translateX(-12vw); } to { transform: translateX(112vw); } }
        @keyframes mv-bob { 0%, 100% { transform: translateY(0) rotate(-4deg); } 50% { transform: translateY(-6px) rotate(3deg); } }
        .mv-plane { transform: translate(-28%, -78%); animation: mv-glide 4s ease-in-out infinite; }
        @keyframes mv-glide { 0%, 100% { transform: translate(-28%, -78%); } 50% { transform: translate(-22%, -90%); } }
        .mv-flock { position: absolute; left: 0; top: 44%; z-index: 1; animation: mv-fly 60s linear infinite; animation-delay: -20s; }
        .mv-flock svg { position: absolute; animation: mv-bob 3.2s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .mv-flock { animation: none; transform: translateX(46vw); }
          .mv-flock svg, .mv-plane { animation: none; }
        }
      `}</style>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      {hillsOnly ? null : <DottedPlane />}
      <div className="mv-flock">
        <DottedEnvelope className="w-8" style={{ left: 0, top: 18 }} />
        <DottedEnvelope className="w-6" style={{ left: 40, top: 0, animationDelay: '-1.1s' }} />
        <DottedEnvelope className="w-5" style={{ left: 74, top: 26, animationDelay: '-2.2s' }} />
      </div>
      <div className={cn('pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b to-transparent', fadeClass)} />
    </div>
  );
}
