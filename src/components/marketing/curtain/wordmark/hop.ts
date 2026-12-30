import gsap from "gsap";
import type { Letters } from "./letters";
import type { Court } from "./throwDot";

const HOP = 0.36;

/** The dot's landing knocks back through the name, from the last letter to the first. */
export function wave(tl: gsap.core.Timeline, letters: Letters, count: number, at: number) {
  for (let i = count - 1, wait = 0; i >= 0; i--, wait += 0.045) {
    tl.call(() => letters.push(i, -3.6, i % 2 ? 70 : -70), undefined, at + wait);
  }
}

/**
 * The dot hops from letter `from` to the last one, painting each, then into its own place.
 * It starts from wherever it is now. When it lands, the whole name jumps in a wave.
 */
export function hopHome(stop: HTMLElement, court: Court, letters: Letters, from: number, onHome: () => void) {
  const { em } = court;
  const route = court.letters.slice(from).map((b, i) => ({ letter: from + i, x: (b.left + b.right) / 2, y: b.top }));
  const spots = [...route, { letter: -1, x: 0, y: 0 }];
  const tl = gsap.timeline({ onComplete: onHome });
  let at = 0;
  let last = { x: Number(gsap.getProperty(stop, "x")), y: Number(gsap.getProperty(stop, "y")) };
  gsap.set(stop, { rotation: (Number(gsap.getProperty(stop, "rotation")) % 90) - 90 * spots.length });

  spots.forEach((to, i) => {
    // The first jump can be a long one, so it gets a little more time.
    const time = i === 0 ? Math.min(0.75, HOP + Math.abs(to.x - last.x) / em / 9) : HOP;
    const peak = Math.min(last.y, to.y) - em * (i === 0 ? 0.3 : 0.16);
    tl.to(stop, { x: to.x, rotation: -90 * (spots.length - 1 - i), duration: time, ease: "none" }, at);
    tl.to(stop, { y: peak, duration: time * 0.45, ease: "power2.out" }, at);
    tl.to(stop, { y: to.y, duration: time * 0.55, ease: "power2.in" }, at + time * 0.45);
    at += time;
    if (to.letter >= 0) {
      tl.call(() => {
        letters.paint(to.letter);
        letters.push(to.letter, 1.4, to.letter % 2 ? 26 : -26);
      }, undefined, at);
    }
    last = to;
  });

  wave(tl, letters, court.letters.length, at);
  tl.to(stop, { y: -em * 0.22, rotation: 90, duration: 0.22, ease: "power2.out" }, at);
  tl.to(stop, { y: 0, rotation: 180, duration: 0.24, ease: "power2.in" }, at + 0.22);
  tl.set(stop, { rotation: 0 });
  return tl;
}
