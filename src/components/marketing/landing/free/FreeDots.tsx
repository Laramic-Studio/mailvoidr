import { useMemo, useRef, type PointerEvent } from "react";
import { buildDots, CELL, DOT, PAD_X, ROWS, type Dot } from "./dots";

const LEVEL_CLASS = ["fill-foreground/[0.04]", "fill-primary/10", "fill-primary/20", "fill-primary"];
const INSET = (CELL - DOT) / 2;
const place = ({ x, y }: Dot) => ({ x: x * CELL + INSET, y: y * CELL + INSET, width: DOT, height: DOT, rx: 2.5 });

/** Delay and speed for the dots that twinkle; a left-to-right fade for the lit ones. */
function dotStyle(dot: Dot, on: boolean) {
  if (dot.lit) {
    return { opacity: on ? dot.shade : 0.06, transition: "opacity 0.5s ease", transitionDelay: on ? `${(dot.x - PAD_X) * 45 + dot.y * 15}ms` : "0ms" };
  }
  return dot.twinkle && { animationDelay: `${dot.twinkle.delay}s`, animationDuration: `${dot.twinkle.dur}s` };
}

/** A number drawn in dots. A soft light follows the pointer. */
export function FreeDots({ text, on }: { text: string; on: boolean }) {
  const glow = useRef<HTMLDivElement>(null);
  const { dots, cols } = useMemo(() => buildDots(text), [text]);
  const viewBox = `0 0 ${cols * CELL} ${ROWS * CELL}`;

  // Written straight to CSS, so moving the pointer never re-renders.
  function onMove(e: PointerEvent<HTMLDivElement>) {
    const g = glow.current;
    if (!g || e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    g.style.setProperty("--mx", `${e.clientX - box.left}px`);
    g.style.setProperty("--my", `${e.clientY - box.top}px`);
    g.style.opacity = "1";
  }
  function onLeave() {
    if (glow.current) glow.current.style.opacity = "0";
  }

  return (
    <div aria-hidden className="relative" onPointerMove={onMove} onPointerLeave={onLeave}>
      <svg viewBox={viewBox} className="w-full [mask-image:radial-gradient(ellipse_at_center,#000_45%,transparent_85%)]">
        {dots.map((dot, i) => (
          <rect key={i} {...place(dot)} className={`${LEVEL_CLASS[dot.level]} ${dot.twinkle ? "dot-twinkle" : ""}`} style={dotStyle(dot, on)} />
        ))}
      </svg>
      <div
        ref={glow}
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 [mask-image:radial-gradient(circle_90px_at_var(--mx)_var(--my),rgba(0,0,0,0.9),transparent)]"
      >
        <svg viewBox={viewBox} className="w-full fill-primary/30">
          {dots.map((dot, i) => !dot.lit && <rect key={i} {...place(dot)} />)}
        </svg>
      </div>
    </div>
  );
}
