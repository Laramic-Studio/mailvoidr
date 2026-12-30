import { useWordmarkMotion } from "./useWordmarkMotion";

const LETTERS = "Mailvoidr".split("");

/** The name across the full width, standing on the footer's floor. Its full stop is a separate block that hops. */
export function HoppingWordmark() {
  const ref = useWordmarkMotion();
  return (
    <div aria-hidden className="pointer-events-none select-none [container-type:inline-size]">
      <div
        ref={ref}
        className="relative -ml-[0.075em] flex items-baseline whitespace-nowrap font-sora text-[22.25cqw] font-semibold leading-[0.9] tracking-[-0.02em] [clip-path:inset(-100vh_-10vw_0_-10vw)]"
      >
        {LETTERS.map((letter, i) => (
          <span key={i} data-letter className="inline-block">
            <span className="inline-block">{letter}</span>
          </span>
        ))}
        <span data-stop className="ml-[0.05em] inline-block shrink-0 h-[0.16em] w-[0.16em] bg-[#3fcf89]" />
      </div>
    </div>
  );
}
