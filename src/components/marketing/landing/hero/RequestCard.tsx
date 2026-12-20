import type { Ref } from "react";
import { HERO_FLOW, type FlowFocus } from "@/content/marketing/home-hero";
import { cn } from "@/lib/utils";
import { FlowCard, FlowCardHead, FlowChip, focusClass } from "./FlowCard";

/** Step 1: the email as it was written. */
export function RequestCard({ cardRef, chipRef, focus }: { cardRef: Ref<HTMLDivElement>; chipRef: Ref<HTMLSpanElement>; focus: FlowFocus }) {
  const { title, status, rows } = HERO_FLOW.request;
  return (
    <FlowCard ref={cardRef}>
      <FlowCardHead title={title} chip={<FlowChip flashRef={chipRef}>{status}</FlowChip>} />
      <dl className={cn("mx-2 mb-2 mt-1 px-2 py-1.5 lg:px-3", focusClass(focus === "request"))}>
        {rows.map(([name, value]) => (
          <div key={name} className="flex items-center justify-between gap-4 py-1.5 text-[12.5px]">
            <dt className="shrink-0 text-muted-foreground">{name}</dt>
            <dd className="truncate">{value}</dd>
          </div>
        ))}
      </dl>
    </FlowCard>
  );
}
