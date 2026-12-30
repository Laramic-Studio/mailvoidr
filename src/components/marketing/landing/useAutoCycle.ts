import { useEffect, useState, type RefObject } from "react";
import { prefersReducedMotion } from "@/lib/motion-preference";
import { useInView } from "./useInView";

/** Shows a list one item at a time, moving on by itself until the visitor picks one. `holds` is how long each stays, in ms. */
export function useAutoCycle(ref: RefObject<Element>, holds: number[]) {
  const seen = useInView(ref, { threshold: 0.35 });
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(false);
  const hold = holds[index];
  const count = holds.length;

  useEffect(() => {
    if (!seen || picked || count < 2 || prefersReducedMotion()) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % count), hold);
    return () => window.clearTimeout(t);
  }, [seen, picked, index, hold, count]);

  const pick = (i: number) => {
    setPicked(true);
    setIndex(i);
  };

  return { index, pick, seen };
}
