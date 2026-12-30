import { cn } from "@/lib/utils";
import { NotchCorner } from "./NotchCorner";

/**
 * The navbar's surface: the notch and its two top curves, as one shape. `outlined` gives it
 * an edge and a shadow that follow the curves, for when it hangs over a page of its own colour.
 */
export function NotchShape({ outlined }: { outlined: boolean }) {
  return (
    <div
      aria-hidden
      className={cn(
        "absolute inset-0 transition-[filter] duration-300",
        outlined &&
          "[filter:drop-shadow(0_0_0.75px_rgb(0_0_0/0.35))_drop-shadow(0_12px_16px_rgb(0_0_0/0.09))] dark:[filter:drop-shadow(0_0_0.75px_rgb(255_255_255/0.45))_drop-shadow(0_12px_16px_rgb(0_0_0/0.5))]",
      )}
    >
      <div className="absolute inset-0 bg-background min-[1180px]:rounded-b-[1.75rem]" />
      <NotchCorner side="left" className="top-3 hidden min-[1180px]:block" />
      <NotchCorner side="right" className="top-3 hidden min-[1180px]:block" />
    </div>
  );
}
