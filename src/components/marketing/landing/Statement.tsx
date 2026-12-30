import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FREE_SENDS_PER_MONTH } from "@/content/marketing/home";
import { prefersReducedMotion } from "@/lib/motion-preference";

gsap.registerPlugin(ScrollTrigger);

const TEXT = `${FREE_SENDS_PER_MONTH} emails free, every month. No credit card. Your API key is ready in under a minute — and the sandbox, SMTP relay and logs come with it.`;
const HIGHLIGHT = new Set([FREE_SENDS_PER_MONTH, "free,", "minute", "sandbox,"]);

/** A paragraph that lights up word by word as you scroll through it. */
export function Statement({
  text = TEXT,
  highlight = HIGHLIGHT,
  testId = "landing-statement",
}: {
  text?: string;
  highlight?: Set<string>;
  testId?: string;
} = {}) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll("[data-w]"),
        { opacity: 0.12 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: 0.5 },
        },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section data-testid={testId} className="relative px-5 py-32 text-white md:px-10 md:py-48">
      <p
        ref={ref}
        className="mx-auto max-w-[1200px] font-sora text-[clamp(1.9rem,4.4vw,4.1rem)] font-medium leading-[1.12] tracking-[-0.04em]"
      >
        <span className="sr-only">{text}</span>
        <span aria-hidden>
          {text.split(" ").map((w, i) => (
            <span key={i} data-w className={highlight.has(w) ? "text-primary" : undefined}>
              {w}{" "}
            </span>
          ))}
        </span>
      </p>
    </section>
  );
}
