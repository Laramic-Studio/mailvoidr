import { cn } from "@/lib/utils";

/** The curve where a notch meets the edge it hangs from: a 28px square of page colour with a round bite out of it. */
export function NotchCorner({ side, className }: { side: "left" | "right"; className?: string }) {
  const left = side === "left";
  return (
    <span
      className={cn("absolute h-7 w-7", left ? "-left-[27.5px]" : "-right-[27.5px]", className)}
      style={{ background: `radial-gradient(circle at ${left ? "0" : "100%"} 100%, transparent 27.5px, hsl(var(--background)) 28px)` }}
    />
  );
}
