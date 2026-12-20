import { StatusPill } from "@/components/avara/StatusPill";
import { CardUnderlay } from "../CardUnderlay";
import { CaseTimeline } from "./CaseTimeline";
import type { FailureCase } from "./cases";
import { useStepPlayer } from "./useStepPlayer";

/** The open email: what went wrong, each step we took, and how it ended. */
export function CaseDetail({ item, active }: { item: FailureCase; active: boolean }) {
  const shown = useStepPlayer(item.steps.length, active, item.id);
  const done = shown >= item.steps.length;

  return (
    <div key={item.id} className="animate-fade relative flex h-full flex-col overflow-hidden p-6 sm:p-8">
      <CardUnderlay icon={item.icon} />
      <p className="relative text-[12.5px] text-muted-foreground">{item.subject}</p>
      <h3 className="relative mt-1.5 max-w-[85%] text-[22px] font-medium leading-tight tracking-[-0.02em]">{item.title}</h3>
      <div className="relative mt-7 flex-1">
        <CaseTimeline steps={item.steps} shown={shown} />
      </div>
      <div className="relative mt-8 border-t border-border/60 pt-5">
        <div className={done ? "opacity-100 transition-opacity duration-500" : "opacity-0"}>
          <StatusPill status={`${item.id}-outcome`} label={item.outcome} tone="success" />
        </div>
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">{item.summary}</p>
      </div>
    </div>
  );
}
