import { cn } from "@/lib/utils";
import { VictoryTrail } from "./VictoryTrail";
import { useWordmark } from "./useWordmark";

const NAME = "Mailvoidr".split("");

/** The name across the full width, standing on the footer's floor. Its green full stop paints the letters, and can be thrown. */
export function Wordmark() {
  const { ref, note } = useWordmark();
  return (
    <div aria-hidden className="pointer-events-none select-none [container-type:inline-size]">
      <div
        ref={ref}
        className="relative -ml-[0.075em] flex items-baseline whitespace-nowrap font-sora text-[22.25cqw] font-semibold leading-[0.9] tracking-[-0.02em] [clip-path:inset(-100vh_-50vw_0_-50vw)]"
      >
        {NAME.map((letter, i) => (
          <span key={i} data-letter={letter} className="inline-block">
            <span data-sway className="relative inline-block origin-bottom">
              <span className="text-[#181818] [-webkit-text-stroke:max(2px,0.014em)_rgb(255_255_255/0.38)] [paint-order:stroke_fill]">{letter}</span>
              <span data-paint className="absolute inset-0 text-[#949494] [-webkit-text-stroke:max(2px,0.014em)_currentColor]">{letter}</span>
            </span>
          </span>
        ))}
        <span
          data-stop
          className="pointer-events-auto relative z-10 ml-[0.05em] inline-block h-[0.16em] w-[0.16em] shrink-0 cursor-grab touch-none before:absolute before:-inset-3 active:cursor-grabbing"
        >
          <span data-block className="absolute inset-0 bg-[#3fcf89]" />
          <svg data-plane viewBox="0 0 24 24" className="absolute -inset-[0.09em] h-[0.34em] w-[0.34em] scale-0" fill="none" stroke="#3fcf89" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" fill="#181818" />
            <path d="m21.854 2.147-10.94 10.939" />
          </svg>
        </span>
        <VictoryTrail />
        <span className={cn("absolute bottom-[0.9em] md:bottom-[0.66em] right-0 leading-none transition-[opacity,transform] duration-500", note ? "opacity-100" : "translate-y-1 opacity-0")}>
          <span className="block font-sans text-[13px] font-normal tracking-normal tabular-nums text-white/70">{note ?? "\u00a0"}</span>
        </span>
      </div>
    </div>
  );
}
