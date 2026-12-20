/** Distance between pulses, and the length of one pulse's fading tail, in px. */
export const SPACING = 460;
export const TRAIL = 130;
export const GLOW = 70;

export const LAYERS = [
  { len: 130, width: 1.4, opacity: 0.3 },
  { len: 64, width: 1.8, opacity: 0.65 },
  { len: 18, width: 2.4, opacity: 1 },
] as const;

/** Two quick surges per beat with a slow drift between, like a heartbeat. */
export function heartbeat(t: number) {
  const x = t % 1.2;
  return Math.exp(-((x / 0.085) ** 2)) + 0.55 * Math.exp(-(((x - 0.25) / 0.085) ** 2));
}

/** The dash offset that puts a pulse of length `len` at travelled distance `p`. */
export const dashOffset = (p: number, len: number) => String(-(((p + TRAIL - len) % SPACING) + SPACING) % SPACING);

/** How many pulses have passed the point `at`. */
export const passed = (at: number, p: number) => (p + TRAIL >= at ? Math.floor((p + TRAIL - at) / SPACING) + 1 : 0);

/** True while any pulse is between `a` and `b`. */
export function isNear([a, b]: [number, number], p: number) {
  for (let front = p + TRAIL; front >= a; front -= SPACING) {
    if (front <= b + TRAIL * 0.7) return true;
  }
  return false;
}
