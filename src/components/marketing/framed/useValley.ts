import { useEffect, useRef } from "react";
import { buildValley, drawValley, type Valley } from "./valley";

const FRAME_MS = 1000 / 30;
/** How long the light takes to cross, in ms, and how much empty room it has at each side. */
const SWEEP_MS = 14_000;
const SWEEP_MARGIN = 400;

/** Paints the valley on a canvas and keeps it moving while it is on screen. */
export function useValley(still: boolean) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    const frameEl = canvas?.parentElement;
    if (!canvas || !ctx || !frameEl) return;

    let valley: Valley | null = null;
    let pointer: { x: number; y: number } | null = null;
    let raf = 0;
    let last = 0;

    const paint = (now: number) => {
      if (!valley) return;
      const track = valley.width + valley.height * 0.5 + SWEEP_MARGIN * 2;
      drawValley(ctx, valley, still ? null : ((now % SWEEP_MS) / SWEEP_MS) * track - SWEEP_MARGIN, still ? null : pointer);
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < FRAME_MS) return;
      last = now;
      paint(now);
    };
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      valley = buildValley(w, h);
      paint(performance.now());
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - box.left, y: e.clientY - box.top };
    };
    const onLeave = () => { pointer = null; };

    const sizes = new ResizeObserver(resize);
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting && !still) raf = requestAnimationFrame(loop);
    });
    resize();
    sizes.observe(canvas);
    seen.observe(canvas);
    frameEl.addEventListener("pointermove", onMove);
    frameEl.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      sizes.disconnect();
      seen.disconnect();
      frameEl.removeEventListener("pointermove", onMove);
      frameEl.removeEventListener("pointerleave", onLeave);
    };
  }, [still]);

  return ref;
}
