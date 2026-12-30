import { useEffect, useState, type RefObject } from "react";
import { prefersReducedMotion } from "@/lib/motion-preference";
import { useInView } from "../useInView";
import { stepsDuration } from "./useStepPlayer";

const HOLD_MS = 2600;

/** Which email is open: moves to the next one on its own until the visitor picks one. */
export function useCaseCycle(ref: RefObject<Element>, stepCounts: number[]) {
  const seen = useInView(ref, { threshold: 0.35 });
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(false);

  useEffect(() => {
    if (!seen || picked || prefersReducedMotion()) return;
    const wait = stepsDuration(stepCounts[index]) + HOLD_MS;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % stepCounts.length), wait);
    return () => window.clearTimeout(t);
  }, [seen, picked, index, stepCounts]);

  const pick = (i: number) => {
    setPicked(true);
    setIndex(i);
  };

  return { index, pick, seen };
}
