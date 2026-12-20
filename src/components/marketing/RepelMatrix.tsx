import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/** Dot size as a share of its cell, and how far (in cells) the cursor pushes. */
const DOT = 10 / 14;
const RADIUS_CELLS = 4.5;
const PUSH = 1.6;
const SPRING = 0.08;
const DAMPING = 0.82;

type Dot = { hx: number; hy: number; x: number; y: number; vx: number; vy: number; lit: boolean };

/**
 * A picture drawn as a grid of round dots ("1" lit, "0" faint) on a canvas.
 * The dots move out of the cursor's way and spring back home when it leaves.
 * Under reduced motion it stays still.
 */
export function RepelMatrix({
  rows,
  className,
  litOpacity = 0.22,
  offOpacity = 0.04,
  reach = RADIUS_CELLS,
}: {
  rows: readonly string[];
  className?: string;
  litOpacity?: number;
  offOpacity?: number;
  /** How far the cursor pushes, in cells. */
  reach?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cols = rows[0]?.length ?? 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !cols) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dots: Dot[] = [];
    let cell = 0;
    let w = 0;
    let h = 0;
    let rgb = "255,255,255";
    const mouse = { x: 0, y: 0, on: false };
    let frame = 0;
    let running = false;

    function layout() {
      w = canvas!.clientWidth;
      cell = w / cols;
      h = cell * rows.length;
      canvas!.style.height = `${h}px`;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const m = getComputedStyle(canvas!).color.match(/\d+(\.\d+)?/g);
      if (m) rgb = m.slice(0, 3).join(",");
      dots = rows.flatMap((row, y) =>
        row.split("").map((c, x) => {
          const hx = x * cell + cell / 2;
          const hy = y * cell + cell / 2;
          return { hx, hy, x: hx, y: hy, vx: 0, vy: 0, lit: c === "1" };
        }),
      );
      draw();
    }

    function draw() {
      ctx!.clearRect(0, 0, w, h);
      const r = (cell * DOT) / 2;
      for (const lit of [false, true]) {
        ctx!.fillStyle = `rgba(${rgb},${lit ? litOpacity : offOpacity})`;
        ctx!.beginPath();
        for (const d of dots) {
          if (d.lit !== lit) continue;
          ctx!.moveTo(d.x + r, d.y);
          ctx!.arc(d.x, d.y, r, 0, Math.PI * 2);
        }
        ctx!.fill();
      }
    }

    function step() {
      const R = cell * reach;
      let moving = false;
      for (const d of dots) {
        if (mouse.on) {
          const dx = d.x - mouse.x;
          const dy = d.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < R && dist > 0.01) {
            const f = (1 - dist / R) * PUSH;
            d.vx += (dx / dist) * f;
            d.vy += (dy / dist) * f;
          }
        }
        d.vx = (d.vx + (d.hx - d.x) * SPRING) * DAMPING;
        d.vy = (d.vy + (d.hy - d.y) * SPRING) * DAMPING;
        d.x += d.vx;
        d.y += d.vy;
        if (Math.abs(d.vx) > 0.02 || Math.abs(d.vy) > 0.02 || Math.abs(d.x - d.hx) > 0.05 || Math.abs(d.y - d.hy) > 0.05) moving = true;
      }
      draw();
      if (moving || mouse.on) {
        frame = requestAnimationFrame(step);
      } else {
        running = false;
      }
    }

    function wake() {
      if (still || running) return;
      running = true;
      frame = requestAnimationFrame(step);
    }

    function onMove(e: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.on = true;
      wake();
    }
    function onLeave() {
      mouse.on = false;
    }

    layout();
    const ro = new ResizeObserver(() => layout());
    ro.observe(canvas);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [rows, cols, litOpacity, offOpacity, reach]);

  return <canvas ref={canvasRef} aria-hidden className={cn("block w-full select-none text-foreground", className)} />;
}
