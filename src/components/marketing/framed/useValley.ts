import { useEffect, useRef } from "react";
import { drawHills, drawLights, RING_LIFE, SETTLED, type Lights } from "./drawValley";
import { buildFlight, drawPlane, planeAt, type Flight } from "./flight";
import { buildValley, type Valley } from "./valley";

/** The plane sets off this many seconds after the page opens. */
const TAKE_OFF = 1.5;
const MAX_RINGS = 5;

/**
 * Paints the valley on a canvas: the hills rise, their dots light up, and a paper plane flies
 * over them. A click sends a ring of light out through the dots. It only runs while on screen.
 */
export function useValley(still: boolean) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    const frameEl = canvas?.parentElement;
    if (!canvas || !ctx || !frameEl) return;

    // Once the hills have settled they are kept as a picture, and only the lights are redrawn.
    const settled = document.createElement("canvas");
    let scene: { valley: Valley; flight: Flight } | null = null;
    let kept = false;
    let pointer: Lights["pointer"] = null;
    let rings: Lights["rings"] = [];
    let age = still ? SETTLED : 0;
    let raf = 0;
    let last = 0;

    const paint = () => {
      if (!scene) return;
      const { valley, flight } = scene;
      if (age < SETTLED) {
        drawHills(ctx, valley, age);
      } else {
        if (!kept) {
          drawHills(ctx, valley, age);
          settled.width = canvas.width;
          settled.height = canvas.height;
          settled.getContext("2d")?.drawImage(canvas, 0, 0);
          kept = true;
        }
        ctx.clearRect(0, 0, valley.width, valley.height);
        ctx.drawImage(settled, 0, 0, valley.width, valley.height);
      }

      const flying = age - TAKE_OFF;
      const resting = { x: valley.width * 0.8, y: flight.heightAt(valley.width * 0.8) };
      const plane = still ? resting : flying > 0 ? planeAt(flight, flying) : null;
      if (age >= SETTLED) {
        // The lights fade in after the opening, so nothing jumps.
        ctx.globalAlpha = still ? 1 : Math.min(1, (age - SETTLED) / 0.8);
        drawLights(ctx, valley, { plane, pointer, rings });
        ctx.globalAlpha = 1;
      }
      if (plane) drawPlane(ctx, flight, plane);
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      age += dt;
      rings = rings.map((ring) => ({ ...ring, age: ring.age + dt })).filter((ring) => ring.age < RING_LIFE);
      paint();
    };
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const valley = buildValley(w, h);
      scene = { valley, flight: buildFlight(valley) };
      kept = false;
      paint();
    };

    const spot = (e: MouseEvent) => {
      const box = canvas.getBoundingClientRect();
      return { x: e.clientX - box.left, y: e.clientY - box.top };
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") pointer = spot(e);
    };
    const onLeave = () => { pointer = null; };
    const onClick = (e: MouseEvent) => {
      if (still || (e.target as Element).closest("a, button")) return;
      rings = [...rings, { ...spot(e), age: 0 }].slice(-MAX_RINGS);
    };

    const sizes = new ResizeObserver(resize);
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (entry.isIntersecting && !still) raf = requestAnimationFrame(loop);
    });
    sizes.observe(canvas);
    seen.observe(canvas);
    frameEl.addEventListener("pointermove", onMove);
    frameEl.addEventListener("pointerleave", onLeave);
    frameEl.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(raf);
      sizes.disconnect();
      seen.disconnect();
      frameEl.removeEventListener("pointermove", onMove);
      frameEl.removeEventListener("pointerleave", onLeave);
      frameEl.removeEventListener("click", onClick);
    };
  }, [still]);

  return ref;
}
