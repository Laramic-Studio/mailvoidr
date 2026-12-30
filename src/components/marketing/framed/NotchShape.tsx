import { cn } from "@/lib/utils";
import { NotchCorner } from "./NotchCorner";

/** Smaller screens have a smaller gap around the hero, and less room beside the notch. */
const CORNER = "top-2 [--bite:20px] min-[1180px]:top-3 min-[1180px]:[--bite:28px]";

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
      <div className="absolute inset-0 rounded-b-[1.75rem] bg-background" />
      <NotchCorner side="left" className={CORNER} />
      <NotchCorner side="right" className={CORNER} />
    </div>
  );
}
