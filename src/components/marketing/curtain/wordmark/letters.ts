import gsap from "gsap";

const STIFFNESS = 210;
const DAMPING = 7.5;
const DOT_GREEN = "#3fcf89";
/** The painted letters: a soft grey, so the name does not glare. Same as in Wordmark.tsx. */
const PAINT = "#949494";
const FULL = "circle(135% at 50% 20%)";
const EMPTY = "circle(0% at 50% 20%)";

/** The nine letters: each one is painted in or knocked back to its outline, and sways on a spring. */
export function createLetters(els: HTMLElement[]) {
  const state = els.map((el) => ({
    sway: el.querySelector<HTMLElement>("[data-sway]"),
    paint: el.querySelector<HTMLElement>("[data-paint]"),
    painted: true,
    y: 0,
    vy: 0,
    turn: 0,
    vturn: 0,
  }));

  /** Paint spreads from where the dot landed, green at first and then soft grey, unless it is to stay green. */
  const paint = (i: number, stayGreen = false) => {
    const l = state[i];
    if (l.painted) return;
    l.painted = true;
    gsap.killTweensOf(l.paint);
    gsap.set(l.paint, { color: DOT_GREEN });
    if (!stayGreen) gsap.to(l.paint, { color: PAINT, duration: 0.55, delay: 0.22, ease: "power1.out" });
    gsap.to(l.paint, { clipPath: FULL, duration: 0.6, ease: "power2.out", overwrite: false });
  };

  const empty = (i: number, now = false) => {
    const l = state[i];
    if (!l.painted && !now) return;
    l.painted = false;
    gsap.killTweensOf(l.paint);
    gsap.to(l.paint, { clipPath: EMPTY, duration: now ? 0 : 0.45, ease: "power2.out" });
  };

  return {
    paint,
    empty,
    /** Green back to grey. */
    settle: (i: number) => gsap.to(state[i].paint, { color: PAINT, duration: 0.5, ease: "power1.out" }),
    emptied: () => state.filter((l) => !l.painted).length,
    firstEmpty: () => state.findIndex((l) => !l.painted),
    /** A push, in font sizes per second (down is positive) and degrees per second. */
    push: (i: number, vy: number, vturn = 0) => {
      const l = state[i];
      l.vy = Math.max(-5, Math.min(5, l.vy + vy));
      l.vturn = Math.max(-260, Math.min(260, l.vturn + vturn));
    },
    step: (dt: number) => {
      for (const l of state) {
        l.vy += (-STIFFNESS * l.y - DAMPING * l.vy) * dt;
        l.vturn += (-STIFFNESS * l.turn - DAMPING * l.vturn) * dt;
        l.y += l.vy * dt;
        l.turn += l.vturn * dt;
        if (l.sway) l.sway.style.transform = `translateY(${l.y.toFixed(4)}em) rotate(${l.turn.toFixed(2)}deg)`;
      }
    },
    reset: () => {
      state.forEach((l, i) => {
        Object.assign(l, { y: 0, vy: 0, turn: 0, vturn: 0 });
        if (l.sway) l.sway.style.transform = "";
        empty(i, true);
      });
    },
  };
}

export type Letters = ReturnType<typeof createLetters>;
