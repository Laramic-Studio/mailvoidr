import { useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

/** Counts up to a number with one decimal, again each time `run` changes. */
export function CountUp({ to, run }: { to: number; run: number }) {
  const [value, setValue] = useState(to);
  const still = useReducedMotion();
  useEffect(() => {
    if (still || run === 0) return;
    let raf = 0;
    const begun = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - begun) / 650);
      setValue(to * (1 - (1 - p) ** 3));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [run, to, still]);
  return <>{value.toFixed(1)}</>;
}
