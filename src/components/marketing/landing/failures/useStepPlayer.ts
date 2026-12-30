import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion-preference";

const STEP_MS = 650;

/** How many steps are showing: they appear one by one, and start over whenever `run` changes. */
export function useStepPlayer(total: number, active: boolean, run: string) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!active) return;
    if (prefersReducedMotion()) {
      setShown(total);
      return;
    }
    setShown(0);
    const timers = Array.from({ length: total }, (_, i) => window.setTimeout(() => setShown(i + 1), 300 + i * STEP_MS));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [total, active, run]);

  return shown;
}

export const stepsDuration = (total: number) => 300 + total * STEP_MS;
