import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "@/components/marketing/landing/useSmoothScroll";

gsap.registerPlugin(ScrollTrigger);

const HOP = 0.36;

/** How far each letter's ink rises above the baseline, in pixels. */
function inkHeights(letters: HTMLElement[]) {
  const ctx = document.createElement("canvas").getContext("2d");
  const { fontWeight, fontSize, fontFamily } = getComputedStyle(letters[0]);
  if (ctx) ctx.font = `${fontWeight} ${fontSize} ${fontFamily}`;
  return letters.map((l) => ctx?.measureText(l.textContent ?? "").actualBoundingBoxAscent ?? 0);
}

/** The full stop drops in, hops from letter to letter, and lands in its own place. */
function hopAcross(letters: HTMLElement[], stop: HTMLElement) {
  const heights = inkHeights(letters);
  const em = parseFloat(getComputedStyle(letters[0]).fontSize);
  const home = stop.offsetLeft + stop.offsetWidth / 2;
  const spots = letters.map((l, i) => ({ x: l.offsetLeft + l.offsetWidth / 2 - home, y: -heights[i] }));
  const turns = letters.length;

  const tl = gsap.timeline();
  tl.set(stop, { x: spots[0].x - em * 0.5, y: -em * 1.7, rotation: -90 * (turns + 1), autoAlpha: 1 });
  [...spots, { x: 0, y: 0 }].forEach((to, i) => {
    const at = i * HOP;
    const from = i === 0 ? null : spots[i - 1];
    tl.to(stop, { x: to.x, rotation: -90 * (turns - i), duration: HOP, ease: "none" }, at);
    if (from) {
      const peak = Math.min(from.y, to.y) - em * 0.16;
      tl.to(stop, { y: peak, duration: HOP * 0.45, ease: "power2.out" }, at);
      tl.to(stop, { y: to.y, duration: HOP * 0.55, ease: "power2.in" }, at + HOP * 0.45);
    } else {
      tl.to(stop, { y: to.y, duration: HOP, ease: "power2.in" }, at);
    }
    const hit = letters[i]?.firstElementChild;
    if (hit) tl.to(hit, { y: em * 0.045, duration: 0.09, ease: "power2.out", yoyo: true, repeat: 1 }, at + HOP);
  });
  tl.to(stop, { y: -em * 0.07, duration: 0.13, ease: "power2.out", yoyo: true, repeat: 1 });
  return tl;
}

/**
 * Letters rise with the scroll as the page lifts off the footer; once they stand, the
 * full stop hops across them. It plays again each time the footer is covered and reopened.
 */
export function useWordmarkMotion() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const row = ref.current;
    const page = document.querySelector("[data-curtain]");
    const stop = row?.querySelector<HTMLElement>("[data-stop]");
    if (!row || !page || !stop || prefersReducedMotion()) return;
    const letters = Array.from(row.querySelectorAll<HTMLElement>("[data-letter]"));
    let hops: gsap.core.Timeline | null = null;

    const clear = () => {
      hops?.kill();
      hops = null;
      gsap.set(letters.map((l) => l.firstElementChild), { y: 0 });
      gsap.set(stop, { autoAlpha: 0 });
    };

    const ctx = gsap.context(() => {
      clear();
      gsap.timeline({
        scrollTrigger: {
          trigger: page,
          start: "bottom bottom",
          end: "max",
          scrub: 0.4,
          onUpdate: ({ progress }) => {
            if (progress > 0.75 && !hops) hops = hopAcross(letters, stop);
            if (progress < 0.1 && hops) clear();
          },
        },
      })
        .fromTo(letters, { yPercent: 115 }, { yPercent: 0, duration: 0.45, stagger: 0.035, ease: "power3.out" })
        .to({}, { duration: 0.2 });
    }, row);

    return () => {
      hops?.kill();
      ctx.revert();
    };
  }, []);

  return ref;
}
