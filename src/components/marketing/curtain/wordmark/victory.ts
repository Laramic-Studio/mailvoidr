import gsap from "gsap";
import { wave } from "./hop";
import type { Letters } from "./letters";
import type { Court } from "./throwDot";

const FLIGHT = 3;

/** From where the dot is, up and round to the left, then across the name and down into the dot's own place. */
function route(x: number, y: number, { em, radius, letters }: Court) {
  const left = letters[0].left;
  const middle = left / 2;
  const turn = `M ${x} ${y} C ${x} ${y - em} ${left - em * 0.35} ${-em * 1.65} ${left + em * 0.15} ${-em * 1.2}`;
  return { turn, whole: `${turn} S ${middle - em * 0.7} ${-em * 0.85} ${middle} ${-em * 1.08} S ${em * 0.12} ${-em * 1.5} 0 ${-radius}` };
}

/**
 * Every letter is knocked empty: the dot becomes the hero's paper plane, flies across the name
 * leaving its dotted trail, and the letters turn green beneath it before settling back.
 */
export function flyVictory(row: HTMLElement, stop: HTMLElement, court: Court, letters: Letters, onHome: () => void) {
  const block = stop.querySelector("[data-block]");
  const plane = stop.querySelector("[data-plane]");
  const trail = row.querySelector<SVGSVGElement>("[data-trail]");
  const paths = Array.from(trail?.querySelectorAll("path") ?? []);
  const [mask] = paths;
  const { em, radius } = court;

  const tidy = () => {
    gsap.set(block, { scale: 1 });
    gsap.set(plane, { scale: 0 });
    gsap.set(trail, { autoAlpha: 0 });
  };
  const tl = gsap.timeline({
    onComplete: () => {
      tidy();
      onHome();
    },
  });
  if (!trail || !mask) return { tl, tidy };

  const { turn, whole } = route(Number(gsap.getProperty(stop, "x")), Number(gsap.getProperty(stop, "y")) - radius, court);
  mask.setAttribute("d", turn);
  const crossing = mask.getTotalLength();
  paths.forEach((p) => p.setAttribute("d", whole));
  const length = mask.getTotalLength();
  gsap.set(trail, { left: stop.offsetLeft + stop.offsetWidth / 2, top: stop.offsetTop + stop.offsetHeight, autoAlpha: 1 });
  gsap.set(mask, { strokeDasharray: length, strokeDashoffset: length });

  const flown = { at: 0 };
  let next = 0;
  const follow = () => {
    const here = mask.getPointAtLength(flown.at);
    const ahead = mask.getPointAtLength(Math.min(length, flown.at + 2));
    const behind = mask.getPointAtLength(Math.max(0, flown.at - 2));
    // The plane is drawn pointing up and to the right, 45 degrees off the path.
    const heading = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI + 45;
    gsap.set(stop, { x: here.x, y: here.y + radius, rotation: heading });
    gsap.set(mask, { strokeDashoffset: length - Math.max(0, flown.at - em * 0.16) });
    while (flown.at > crossing && next < court.letters.length && here.x > court.letters[next].left) {
      letters.paint(next, true);
      letters.push(next, 1.2, next % 2 ? 24 : -24);
      next += 1;
    }
  };

  tl.to(block, { scale: 0, duration: 0.25, ease: "power2.in" }, 0);
  tl.fromTo(plane, { scale: 0 }, { scale: 1, duration: 0.45, ease: "back.out(2)" }, 0.15);
  tl.to(flown, { at: length, duration: FLIGHT, ease: "sine.inOut", onUpdate: follow }, 0.15);

  const landed = 0.15 + FLIGHT;
  tl.to(plane, { scale: 0, duration: 0.2, ease: "power2.in" }, landed - 0.15);
  tl.set(stop, { x: 0, y: 0, rotation: 0 }, landed + 0.05);
  tl.to(block, { scale: 1, duration: 0.45, ease: "back.out(2.5)" }, landed + 0.05);
  wave(tl, letters, court.letters.length, landed + 0.05);
  tl.to(trail, { autoAlpha: 0, duration: 0.8 }, landed + 0.3);
  court.letters.forEach((_, i) => tl.call(() => letters.settle(i), undefined, landed + 1.1 + i * 0.07));
  tl.to({}, { duration: 0.6 });
  return { tl, tidy };
}
