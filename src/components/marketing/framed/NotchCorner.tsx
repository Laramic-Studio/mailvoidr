import { cn } from "@/lib/utils";

/**
 * The curve where a notch meets the edge it hangs from: a square of page colour with a round
 * bite out of it. 28px across, or whatever `--bite` says.
 */
export function NotchCorner({ side, className }: { side: "left" | "right"; className?: string }) {
  const left = side === "left";
  return (
    <span
      className={cn("absolute h-[--bite] w-[--bite] [--bite:28px]", left ? "left-[calc(0.5px-var(--bite))]" : "right-[calc(0.5px-var(--bite))]", className)}
      style={{ background: `radial-gradient(circle var(--bite) at ${left ? "0" : "100%"} 100%, transparent calc(100% - 0.5px), hsl(var(--background)) 100%)` }}
    />
  );
}
