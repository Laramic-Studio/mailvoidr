import { useEffect, useMemo, useRef, useState } from "react";
import { FREE_SENDS_PER_MONTH } from "@/content/marketing/home";
import { prefersReducedMotion } from "./useSmoothScroll";

/*
 * The free tier, drawn as a dot matrix — like a commit graph with the number lit inside it.
 */

// 5×7 glyphs ("1" = lit). The comma is narrower.
const GLYPHS: Record<string, string[]> = {
  "0": ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  ",": ["00", "00", "00", "00", "00", "01", "10"],
};

const CELL = 14;
const DOT = 10;
const PAD_X = 12;
const PAD_Y = 4;
const ROWS = 7 + PAD_Y * 2;

/** Small seeded random, so the background pattern is the same on every render. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

type Dot = {
  x: number;
  y: number;
  lit: boolean;
  level: number;
  twinkle?: { delay: number; dur: number };
  shade: number;
};

function buildDots(text: string): { dots: Dot[]; cols: number } {
  const chars = text.split("").filter((c) => GLYPHS[c]);
  const textCols = chars.reduce(
    (n, c, i) => n + GLYPHS[c][0].length + (i > 0 ? 1 : 0),
    0,
  );
  const cols = textCols + PAD_X * 2;

  const lit = new Set<string>();
  let x = PAD_X;
  chars.forEach((c, i) => {
    if (i > 0) x += 1;
    GLYPHS[c].forEach((row, ry) => {
      row.split("").forEach((bit, rx) => {
        if (bit === "1") lit.add(`${x + rx},${PAD_Y + ry}`);
      });
    });
    x += GLYPHS[c][0].length;
  });

  const rand = rng(7);
  const dots: Dot[] = [];
  for (let y = 0; y < ROWS; y++) {
    for (let cx = 0; cx < cols; cx++) {
      const isLit = lit.has(`${cx},${y}`);
      const r = rand();
      // Background: mostly empty, some low and mid activity, like a commit graph.
      const level = isLit ? 3 : r < 0.62 ? 0 : r < 0.86 ? 1 : 2;
      const tw =
        !isLit && rand() < 0.14
          ? { delay: rand() * 6, dur: 2.5 + rand() * 3 }
          : undefined;
      dots.push({
        x: cx,
        y,
        lit: isLit,
        level,
        twinkle: tw,
        shade: 0.7 + rand() * 0.3,
      });
    }
  }
  return { dots, cols };
}

const LEVEL_FILL = [
  "rgba(255,255,255,0.035)",
  "hsl(var(--primary) / 0.1)",
  "hsl(var(--primary) / 0.2)",
];

export function FreeTier() {
  const ref = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const { dots, cols } = useMemo(() => buildDots(FREE_SENDS_PER_MONTH), []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      setOn(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // A soft light follows the pointer, lifting the dots under it. Written straight to CSS vars, no re-render.
  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const g = glowRef.current;
    if (!g || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    g.style.setProperty("--mx", `${e.clientX - r.left}px`);
    g.style.setProperty("--my", `${e.clientY - r.top}px`);
    g.style.opacity = "1";
  }
  function onLeave() {
    if (glowRef.current) glowRef.current.style.opacity = "0";
  }

  const w = cols * CELL;
  const h = ROWS * CELL;
  const inset = (CELL - DOT) / 2;

  return (
    <section
      data-testid="landing-free"
      className="relative px-5 py-20 text-white md:px-10 md:py-28"
    >
      <div ref={ref} className="mx-auto max-w-[1100px]">
        <h2 className="sr-only">
          {FREE_SENDS_PER_MONTH} emails free every month
        </h2>
        <div
          className="relative"
          onPointerMove={onMove}
          onPointerLeave={onLeave}
        >
          <svg
            aria-hidden
            viewBox={`0 0 ${w} ${h}`}
            className="w-full [mask-image:radial-gradient(ellipse_at_center,#000_45%,transparent_85%)]"
          >
            {dots.map((d, i) =>
              d.lit ? (
                <rect
                  key={i}
                  x={d.x * CELL + inset}
                  y={d.y * CELL + inset}
                  width={DOT}
                  height={DOT}
                  rx={2.5}
                  fill="hsl(var(--primary))"
                  style={{
                    opacity: on ? d.shade : 0.06,
                    transition: "opacity 0.5s ease",
                    transitionDelay: on
                      ? `${(d.x - PAD_X) * 45 + d.y * 15}ms`
                      : "0ms",
                  }}
                />
              ) : (
                <rect
                  key={i}
                  x={d.x * CELL + inset}
                  y={d.y * CELL + inset}
                  width={DOT}
                  height={DOT}
                  rx={2.5}
                  fill={LEVEL_FILL[d.level]}
                  className={d.twinkle ? "dot-twinkle" : undefined}
                  style={
                    d.twinkle
                      ? {
                          animationDelay: `${d.twinkle.delay}s`,
                          animationDuration: `${d.twinkle.dur}s`,
                        }
                      : undefined
                  }
                />
              ),
            )}
          </svg>

          {/* the same grid in green, shown only in a small circle around the pointer */}
          <div
            ref={glowRef}
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 [mask-image:radial-gradient(circle_90px_at_var(--mx)_var(--my),rgba(0,0,0,0.9),transparent)]"
          >
            <svg viewBox={`0 0 ${w} ${h}`} className="w-full">
              {dots.map((d, i) =>
                d.lit ? null : (
                  <rect
                    key={i}
                    x={d.x * CELL + inset}
                    y={d.y * CELL + inset}
                    width={DOT}
                    height={DOT}
                    rx={2.5}
                    fill="hsl(var(--primary) / 0.28)"
                  />
                ),
              )}
            </svg>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center gap-3 text-center">
          <p className="font-code text-[12px] uppercase tracking-[0.14em] text-white/70">
            emails free · <span className="text-primary">every month</span>
          </p>
          <p className="font-code text-[11px] text-white/35">
            No credit card · API key in a minute · Sandbox, SMTP and logs
            included
          </p>
        </div>
      </div>
    </section>
  );
}
