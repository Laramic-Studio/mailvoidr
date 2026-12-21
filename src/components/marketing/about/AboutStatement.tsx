import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "@/components/marketing/landing/useSmoothScroll";
import { ABOUT_STATEMENT } from "@/content/marketing/about";

gsap.registerPlugin(ScrollTrigger);

const HIGHLIGHT = new Set<string>(ABOUT_STATEMENT.highlight);

/** Words that light up one by one as the section scrolls through. */
function Words({ text, accent }: { text: string; accent?: boolean }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(" ").map((w, i) => {
          const word = w.replace(/[.,]$/, "");
          return (
            <span key={i} data-w>
              {accent && HIGHLIGHT.has(word) ? <span className="text-primary">{word}</span> : word}
              {w.slice(word.length)}{" "}
            </span>
          );
        })}
      </span>
    </>
  );
}

/** Why we exist: the promise, three everyday examples of it, then what we do about it. */
export function AboutStatement() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll("[data-w]"),
        { opacity: 0.16 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 55%", scrub: 0.5 },
        },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section data-testid="about-statement" className="px-5 py-24 md:px-10 md:py-36">
      <div ref={ref} className="mx-auto max-w-[1000px] text-center">
        <h2 className="text-balance text-[clamp(2.2rem,4.6vw,3.9rem)] font-normal leading-[1.06] tracking-[-0.04em]">
          <Words text={ABOUT_STATEMENT.lead} />
        </h2>

        <ul className="mx-auto mt-10 grid max-w-[880px] gap-3 text-[clamp(1.1rem,1.6vw,1.35rem)] leading-snug tracking-[-0.015em] text-muted-foreground sm:grid-cols-3 sm:gap-8">
          {ABOUT_STATEMENT.examples.map((line) => (
            <li key={line} className="text-balance">
              <Words text={line} />
            </li>
          ))}
        </ul>

        <p className="mx-auto mt-10 max-w-[34rem] text-pretty text-[16px] leading-relaxed text-foreground/80 md:text-[18px]">
          <Words text={ABOUT_STATEMENT.close} accent />
        </p>
      </div>
    </section>
  );
}
