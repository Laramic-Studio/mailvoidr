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

export const CELL = 14;
export const DOT = 10;
export const PAD_X = 12;
const PAD_Y = 4;
export const ROWS = 7 + PAD_Y * 2;

/** Small seeded random, so the background pattern is the same on every render. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export type Dot = {
  x: number;
  y: number;
  lit: boolean;
  level: number;
  twinkle?: { delay: number; dur: number };
  shade: number;
};

/** The number as lit dots on a quiet, uneven background. */
export function buildDots(text: string): { dots: Dot[]; cols: number } {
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
