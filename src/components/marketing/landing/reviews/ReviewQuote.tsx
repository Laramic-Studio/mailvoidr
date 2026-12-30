import { cn } from "@/lib/utils";

const WORD_MS = 45;

/** One review in large type. Its words light up in reading order when it comes on. */
export function ReviewQuote({ text, on }: { text: string; on: boolean }) {
  return (
    <blockquote
      aria-hidden={!on}
      className={cn(
        // All quotes share one cell, so the section keeps its height as they change.
        "col-start-1 row-start-1 text-pretty text-[clamp(1.5rem,3.1vw,2.6rem)] font-normal leading-[1.22] tracking-[-0.03em] transition-opacity duration-300",
        on ? "opacity-100" : "pointer-events-none select-none opacity-0",
      )}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(/\s+/).map((word, i) => (
          <span
            key={i}
            className={cn("transition-opacity ease-out motion-reduce:transition-none", on ? "opacity-100 duration-500" : "opacity-15 duration-0")}
            style={{ transitionDelay: on ? `${150 + i * WORD_MS}ms` : "300ms" }}
          >
            {word}{" "}
          </span>
        ))}
      </span>
    </blockquote>
  );
}
