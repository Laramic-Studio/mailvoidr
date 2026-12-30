import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion-preference";
import { TURNS } from "./turns";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Plays the conversation once the card is on screen: question, tool calls, then the answer typed out. */
export function useConversation(start: boolean) {
  const [shown, setShown] = useState<{ turn: number; steps: number; chars: number }>({ turn: -1, steps: 0, chars: 0 });

  useEffect(() => {
    if (!start) return;
    if (prefersReducedMotion()) {
      setShown({ turn: TURNS.length - 1, steps: 99, chars: 9999 });
      return;
    }
    let cancelled = false;
    (async () => {
      for (let t = 0; t < TURNS.length; t++) {
        if (cancelled) return;
        setShown({ turn: t, steps: 0, chars: 0 });
        await wait(700);
        for (let k = 1; k <= TURNS[t].steps.length; k++) {
          if (cancelled) return;
          setShown({ turn: t, steps: k, chars: 0 });
          await wait(550);
        }
        const text = TURNS[t].answer;
        for (let c = 2; c <= text.length + 1; c += 2) {
          if (cancelled) return;
          setShown({ turn: t, steps: 99, chars: c });
          await wait(16);
        }
        await wait(1100);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [start]);

  return shown;
}
