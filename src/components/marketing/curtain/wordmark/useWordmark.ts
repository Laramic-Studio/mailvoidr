import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "@/components/marketing/landing/useSmoothScroll";
import { createLetters } from "./letters";
import { createPlay } from "./play";
import { listenToPointer } from "./pointer";

gsap.registerPlugin(ScrollTrigger);

/**
 * Outlined letters rise as the page lifts off the footer. Once they stand, the dot hops
 * across and paints them, and then it can be thrown. It all starts over each time the
 * footer is covered and reopened. With reduced motion the name just stands there, painted.
 */
export function useWordmark() {
  const ref = useRef<HTMLDivElement>(null);
  /** The few words above the dot: an invitation, then the score. */
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    const row = ref.current;
    const page = document.querySelector("[data-curtain]");
    const stop = row?.querySelector<HTMLElement>("[data-stop]");
    if (!row || !page || !stop || prefersReducedMotion()) return;

    const els = Array.from(row.querySelectorAll<HTMLElement>("[data-letter]"));
    const letters = createLetters(els);
    let thrown = false;
    let running = false;
    const play = createPlay(row, els, stop, letters, {
      onHome: () => setNote(thrown ? null : "Throw me"),
      onCount: (emptied) => setNote(emptied ? `${emptied} of ${els.length}` : null),
      onWin: () => setNote("All nine!"),
    });
    const tick = (_time: number, ms: number) => play.step(ms / 1000);

    const cover = () => {
      running = false;
      gsap.ticker.remove(tick);
      play.reset();
      setNote(null);
    };
    const uncover = () => {
      running = true;
      gsap.ticker.add(tick);
      play.enter();
    };

    let rise: gsap.core.Timeline | null = null;
    const ctx = gsap.context(() => {
      rise = gsap
        .timeline({
          scrollTrigger: {
            trigger: page,
            start: "bottom bottom",
            end: "max",
            scrub: 0.4,
            onUpdate: ({ progress }) => {
              if (progress > 0.75 && !running) uncover();
              if (progress < 0.1 && running) cover();
            },
          },
        })
        .fromTo(els, { yPercent: 115 }, { yPercent: 0, duration: 0.45, stagger: 0.035, ease: "power3.out" })
        .to({}, { duration: 0.2 });
    }, row);
    cover();

    // Pages grow when their data arrives, which moves the point where the curtain lifts.
    const resized = new ResizeObserver(() => rise?.scrollTrigger?.refresh());
    resized.observe(page);

    const unlisten = listenToPointer(els, stop, play, letters, () => {
      if (!thrown) setNote(null);
      thrown = true;
    });

    return () => {
      unlisten();
      resized.disconnect();
      cover();
      ctx.revert();
    };
  }, []);

  return { ref, note };
}
