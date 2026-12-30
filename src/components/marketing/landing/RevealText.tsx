import { useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";
import { prefersReducedMotion } from "@/lib/motion-preference";

gsap.registerPlugin(ScrollTrigger);

/**
 * Headline that rises word-by-word out of a mask when it scrolls into view
 * (or right away, with `onMount`). Pure CSS transitions toggled by an
 * IntersectionObserver: no transform cache to go stale, and it measures real
 * geometry, so it works inside pinned sections too. Text stays real text for
 * SEO and screen readers; the split spans are an aria-hidden copy.
 */
export function RevealText({
  text,
  as: Tag = "h2",
  className,
  wordClassName,
  delay = 0,
  onMount = false,
  stagger = 0.06,
}: {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
  wordClassName?: (word: string, index: number) => string | undefined;
  delay?: number;
  onMount?: boolean;
  stagger?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (onMount || prefersReducedMotion()) {
      const id = requestAnimationFrame(() => setRevealed(true));
      return () => cancelAnimationFrame(id);
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [onMount]);

  const words = text.split(" ");
  // One ref type for every allowed tag; they are all plain HTML elements.
  const Comp = Tag as "div";
  return (
    <Comp ref={ref} className={className} data-revealed={revealed ? "" : undefined}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((word, i) => (
          <span key={i} className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
            <span
              data-word
              className={cn("reveal-word", wordClassName?.(word, i))}
              style={{ transitionDelay: `${delay + i * stagger}s` }}
            >
              {word}
            </span>
            {i < words.length - 1 ? "\u00a0" : null}
          </span>
        ))}
      </span>
    </Comp>
  );
}

/** Fades + rises its children once when scrolled into view. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(el, {
        opacity: 0,
        y,
        filter: "blur(6px)",
        duration: 1,
        ease: "expo.out",
        delay,
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
        clearProps: "filter",
      });
    }, el);
    return () => ctx.revert();
  }, [delay, y]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/** Small mono section label with an index, e.g. "01 — Delivery". */
/** Section eyebrow: green mono label, same as the hero and the failure cases. */
export function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="font-code text-[12px] uppercase tracking-[0.14em] text-primary">{children}</p>;
}
