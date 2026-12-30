/** A letter as the thrown dot sees it. Positions are in pixels from the dot's own place; up is negative. */
export interface LetterBox {
  left: number;
  right: number;
  top: number;
}

/** Everything the dot can bounce off. */
export interface Court {
  /** The wordmark's font size, which every speed scales with. */
  em: number;
  radius: number;
  left: number;
  right: number;
  top: number;
  letters: LetterBox[];
}

export interface Dot {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface Hit {
  letter: number;
  /** Speed of the knock, in font sizes per second. */
  force: number;
}

const GRAVITY = 13;
const BOUNCE = 0.68;

/** Moves the dot by one small step and returns the letters it struck. `dot.y` is its centre; the floor is the baseline. */
export function stepDot(dot: Dot, court: Court, dt: number): Hit[] {
  const { em, radius, letters } = court;
  dot.vy += GRAVITY * em * dt;
  dot.vx *= 1 - 0.25 * dt;
  dot.x += dot.vx * dt;
  dot.y += dot.vy * dt;

  if (dot.x < court.left + radius || dot.x > court.right - radius) {
    dot.x = Math.min(Math.max(dot.x, court.left + radius), court.right - radius);
    dot.vx *= -BOUNCE;
  }
  if (dot.y < court.top + radius) {
    dot.y = court.top + radius;
    dot.vy = Math.abs(dot.vy) * BOUNCE;
  }

  const hits: Hit[] = [];
  letters.forEach((box, letter) => {
    const force = bounceOff(dot, box, radius);
    if (force > 0) hits.push({ letter, force: force / em });
  });

  if (dot.y > -radius) {
    dot.y = -radius;
    dot.vy *= -BOUNCE;
    dot.vx *= 0.9;
  }
  return hits;
}

/** Pushes the dot out of a letter and turns it back. Returns the speed it struck with, or 0. */
function bounceOff(dot: Dot, box: LetterBox, radius: number) {
  const nearX = Math.min(Math.max(dot.x, box.left), box.right);
  const nearY = Math.min(Math.max(dot.y, box.top), 0);
  let nx = dot.x - nearX;
  let ny = dot.y - nearY;
  const gap = Math.hypot(nx, ny);
  if (gap >= radius) return 0;

  if (gap === 0) {
    // Let go of inside a letter: leave through the top.
    nx = 0;
    ny = -1;
    dot.y = box.top - radius;
  } else {
    nx /= gap;
    ny /= gap;
    dot.x = nearX + nx * radius;
    dot.y = nearY + ny * radius;
  }
  const into = -(dot.vx * nx + dot.vy * ny);
  if (into <= 0) return 0;
  dot.vx += (1 + BOUNCE) * into * nx;
  dot.vy += (1 + BOUNCE) * into * ny;
  dot.vx *= 0.985;
  return into;
}
