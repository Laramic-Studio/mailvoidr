import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion-preference";
import { BY_ID, KEYS } from "./keys";

/** Types out the active stack's line. The board plays itself until someone presses a key. */
export function useStackPlayer(seen: boolean, visible: boolean) {
  const [active, setActive] = useState("node");
  const [touched, setTouched] = useState(false);
  const [typed, setTyped] = useState(0);
  const { length } = BY_ID[active].line;

  useEffect(() => {
    if (!seen) return;
    if (prefersReducedMotion()) {
      setTyped(length);
      return;
    }
    setTyped(0);
    const t = window.setInterval(() => setTyped((n) => Math.min(n + 1, length)), 22);
    return () => window.clearInterval(t);
  }, [active, seen, length]);

  useEffect(() => {
    if (!visible || touched || prefersReducedMotion()) return;
    const t = window.setInterval(() => {
      setActive((cur) => KEYS[(KEYS.findIndex((k) => k.id === cur) + 1) % KEYS.length].id);
    }, 3400);
    return () => window.clearInterval(t);
  }, [visible, touched]);

  const press = (id: string) => {
    setTouched(true);
    setActive(id);
  };

  return { active, typed, press };
}
