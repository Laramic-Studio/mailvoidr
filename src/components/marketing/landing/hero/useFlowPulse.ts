import { useEffect, useRef, useState, type RefObject } from "react";
import { dashOffset, GLOW, heartbeat, isNear, LAYERS, passed, TRAIL } from "./flow-pulse";
import type { FlowGeometry } from "./useFlowLanes";

type CardRefs = Record<"request" | "sandbox" | "live" | "chat", RefObject<HTMLDivElement>>;

function light(el: HTMLElement | null, on: boolean) {
  if (el && (el.dataset.lit === "true") !== on) el.dataset.lit = String(on);
}

/** Runs the pulse along both lanes; the cards answer as it passes. Rests while off screen. */
export function useFlowPulse(geo: FlowGeometry | null, wrap: RefObject<HTMLDivElement>, cards: CardRefs, still: boolean) {
  const strokes = useRef<(SVGPathElement | null)[]>([]);
  const glows = useRef<(SVGPathElement | null)[]>([]);
  const chip = useRef<HTMLSpanElement>(null);
  const [liveStep, setLiveStep] = useState(3);
  const [testRun, setTestRun] = useState(0);
  const { request, sandbox, live, chat } = cards;

  useEffect(() => {
    const root = wrap.current;
    if (!geo || still || !root) return;
    const [top, bottom] = geo.lanes;
    const begun = performance.now();
    let raf = 0;
    let running = false;
    let last = begun;
    let p = -TRAIL;
    let steps: number[] = [];

    const draw = (beat: number) => {
      for (const lane of [0, 1]) {
        LAYERS.forEach((l, k) => {
          const s = strokes.current[lane * LAYERS.length + k];
          if (s) s.style.strokeDashoffset = dashOffset(p, l.len);
        });
        const g = glows.current[lane];
        if (!g) continue;
        g.style.strokeDashoffset = dashOffset(p, GLOW);
        g.style.opacity = String(0.12 + 0.4 * Math.min(1, beat));
      }
    };

    const react = (prev: number) => {
      light(request.current, isNear(top.marks.request, p));
      light(sandbox.current, isNear(top.marks.branch, p));
      light(live.current, isNear(bottom.marks.branch, p));
      light(chat.current, isNear(top.marks.chat, p));
      const reached = (at: number) => passed(at, p) > passed(at, prev);
      if (reached(0) && chip.current) {
        const el = chip.current;
        el.dataset.flash = "true";
        window.setTimeout(() => { el.dataset.flash = "false"; }, 180);
      }
      if (reached(top.marks.branch[0])) setTestRun((n) => n + 1);
      if (reached(bottom.marks.branch[0])) {
        steps.forEach((t) => window.clearTimeout(t));
        setLiveStep(0);
        steps = [1, 2, 3].map((s) => window.setTimeout(() => setLiveStep(s), s * 330));
      }
    };

    const frame = (now: number) => {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const beat = heartbeat((now - begun) / 1000);
      const prev = p;
      p += dt * 110 * (0.32 + 2.2 * beat);
      draw(beat);
      react(prev);
      raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting === running) return;
      running = e.isIntersecting;
      last = performance.now();
      cancelAnimationFrame(raf);
      if (running) raf = requestAnimationFrame(frame);
    });
    io.observe(root);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      steps.forEach((t) => window.clearTimeout(t));
    };
  }, [geo, still, wrap, request, sandbox, live, chat]);

  return { strokes, glows, chip, liveStep, testRun };
}
