import gsap from "gsap";
import { hopHome } from "./hop";
import type { Letters } from "./letters";
import { measureCourt } from "./measure";
import { stepDot, type Court, type Dot } from "./throwDot";
import { flyVictory } from "./victory";

const STEP = 1 / 240;
/** Longest a thrown dot stays out before it heads home, in seconds. */
const MAX_FLIGHT = 7;
/** How long it lies still first, which leaves a moment to pick it up and throw again. */
const REST = 0.8;

interface PlayEvents {
  /** The dot is back in its own place. */
  onHome: () => void;
  /** The number of empty letters changed while playing. */
  onCount: (emptied: number) => void;
  /** Every letter is empty. */
  onWin: () => void;
}

/** Runs the dot: its entrance, being held, being thrown, and finding its way home. */
export function createPlay(row: HTMLElement, els: HTMLElement[], stop: HTMLElement, letters: Letters, events: PlayEvents) {
  let court: Court | null = null;
  let hops: gsap.core.Timeline | null = null;
  let dot: Dot | null = null;
  let flight = 0;
  let still = 0;
  let count = 0;
  /** During the entrance and the victory flight the dot can't be picked up. */
  let locked = true;
  let tidy: (() => void) | null = null;

  const halt = () => {
    hops?.kill();
    hops = null;
    dot = null;
    tidy?.();
    tidy = null;
  };

  const home = () => {
    locked = false;
    events.onHome();
  };

  const win = () => {
    if (!court) return;
    halt();
    locked = true;
    events.onWin();
    const flight = flyVictory(row, stop, court, letters, home);
    hops = flight.tl;
    tidy = flight.tidy;
  };

  const goHome = (from: number) => {
    if (!court) return;
    halt();
    hops = hopHome(stop, court, letters, from, home);
  };

  const launch = (vx: number, vy: number) => {
    if (!court) return;
    dot = { x: Number(gsap.getProperty(stop, "x")), y: Number(gsap.getProperty(stop, "y")) - court.radius, vx, vy };
    flight = 0;
    still = 0;
  };

  const land = () => {
    if (!court || !dot) return;
    const { x } = dot;
    const under = court.letters.findIndex((b) => x < b.right);
    const empty = letters.firstEmpty();
    const starts = [under, empty].filter((i) => i >= 0);
    goHome(starts.length ? Math.min(...starts) : court.letters.length);
  };

  const fly = (dt: number) => {
    if (!court || !dot) return;
    flight += dt;
    for (let left = Math.min(dt, 0.05); left > 0 && dot; left -= STEP) {
      for (const { letter, force } of stepDot(dot, court, STEP)) {
        letters.push(letter, Math.min(force * 0.45, 3), Math.max(-90, Math.min(90, (dot.vx / court.em) * 14)));
        if (force > 0.9) letters.empty(letter);
      }
    }
    if (letters.emptied() === els.length) return win();
    const spin = (dot.vx * dt * 57) / court.radius / 1.4;
    gsap.set(stop, { x: dot.x, y: dot.y + court.radius, rotation: `+=${spin}` });
    still = Math.hypot(dot.vx, dot.vy) < court.em * 0.35 ? still + dt : 0;
    if (still > REST || flight > MAX_FLIGHT) land();
  };

  return {
    enter: () => {
      court = measureCourt(row, els, stop);
      const first = court.letters[0];
      gsap.set(stop, { x: first.left - court.em * 0.2, y: -court.em * 1.6, rotation: 0, autoAlpha: 1 });
      goHome(0);
    },
    /** Picks the dot up, even in mid-air. Returns false when it can't be. */
    hold: () => {
      if (locked) return false;
      halt();
      court = measureCourt(row, els, stop);
      return true;
    },
    /** Lets go of the dot at a speed in pixels per second. */
    release: (vx: number, vy: number) => {
      if (!court) return;
      const slow = Math.min(1, (court.em * 11) / Math.max(1, Math.hypot(vx, vy)));
      launch(vx * slow, vy * slow);
    },
    /** A click instead of a throw: the dot kicks itself up over the name. */
    kick: () => {
      if (court) launch(-court.em * (3 + Math.random() * 2.5), -court.em * 5.5);
    },
    step: (dt: number) => {
      fly(dt);
      letters.step(Math.min(dt, 0.03));
      const now = letters.emptied();
      if (!locked && now !== count) events.onCount(now);
      count = now;
    },
    reset: () => {
      halt();
      locked = true;
      letters.reset();
      gsap.set(stop, { autoAlpha: 0, x: 0, y: 0, rotation: 0 });
    },
  };
}

export type Play = ReturnType<typeof createPlay>;
