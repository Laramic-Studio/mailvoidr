import type { Ref } from "react";
import { HERO_FLOW, type FlowFocus } from "@/content/marketing/home-hero";
import { cn } from "@/lib/utils";
import { FlowCard, FlowCardHead, FlowChip, focusClass } from "./FlowCard";

/** Step 2b: the real email, followed until it is opened. `step` is the last thing that happened. */
export function DeliveryCard({ cardRef, step, focus }: { cardRef: Ref<HTMLDivElement>; step: number; focus: FlowFocus }) {
  const { title, chip, timeline, note } = HERO_FLOW.live;
  return (
    <FlowCard ref={cardRef} className="flex h-full flex-col">
      <FlowCardHead title={title} chip={<FlowChip>{chip}</FlowChip>} />
      <ol className="px-2 pt-1.5 lg:px-3">
        {timeline.map(([time, event], i) => {
          const done = i <= step;
          const last = i === timeline.length - 1;
          return (
            <li key={event} className={cn("relative flex items-center gap-2.5 px-2 py-1 text-[12.5px]", focusClass(focus === event.toLowerCase()))}>
              {!last && (
                <span aria-hidden className={cn("absolute left-[11px] top-[18px] h-[18px] w-px transition-colors duration-300", i < step ? "bg-primary/50" : "bg-foreground/[0.12]")} />
              )}
              <span aria-hidden className={cn("relative h-[7px] w-[7px] shrink-0 rounded-full transition-colors duration-300", done ? "bg-primary" : "bg-foreground/20")} />
              <span className={cn("transition-opacity duration-300", !done && "opacity-40")}>{event}</span>
              <span className={cn("ml-auto tabular-nums text-muted-foreground transition-opacity duration-300", !done && "opacity-0")}>{time}</span>
            </li>
          );
        })}
      </ol>
      <p className={cn("mx-2 mb-2 mt-auto px-2 py-2 text-[12px] leading-snug text-muted-foreground lg:px-3", focusClass(focus === "app"))}>{note}</p>
    </FlowCard>
  );
}
