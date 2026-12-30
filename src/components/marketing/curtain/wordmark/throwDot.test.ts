import { describe, expect, it } from "vitest";
import { stepDot, type Court, type Dot, type Hit } from "./throwDot";

const court: Court = {
  em: 100,
  radius: 8,
  left: -500,
  right: 20,
  top: -300,
  letters: [
    { left: -400, right: -300, top: -73 },
    { left: -290, right: -200, top: -55 },
  ],
};

function run(dot: Dot, seconds: number) {
  const hits: Hit[] = [];
  for (let t = 0; t < seconds; t += 1 / 240) hits.push(...stepDot(dot, court, 1 / 240));
  return hits;
}

describe("stepDot", () => {
  it("strikes the letter it falls on and comes to rest on top of it", () => {
    const dot = { x: -350, y: -250, vx: 0, vy: 0 };
    const hits = run(dot, 6);
    expect(hits[0].letter).toBe(0);
    expect(hits[0].force).toBeGreaterThan(1);
    expect(dot.y).toBeCloseTo(-81, 0);
  });

  it("never leaves the footer, however hard it is thrown", () => {
    const dot = { x: 0, y: -100, vx: 900, vy: -1800 };
    for (let i = 0; i < 2400; i++) {
      stepDot(dot, court, 1 / 240);
      expect(dot.x).toBeGreaterThanOrEqual(court.left);
      expect(dot.x).toBeLessThanOrEqual(court.right);
      expect(dot.y).toBeLessThanOrEqual(0);
      expect(dot.y).toBeGreaterThanOrEqual(court.top);
    }
  });

  it("comes out of a letter it was let go inside", () => {
    const dot = { x: -350, y: -30, vx: 0, vy: 0 };
    run(dot, 0.05);
    expect(dot.y).toBeLessThanOrEqual(-80);
  });
});
