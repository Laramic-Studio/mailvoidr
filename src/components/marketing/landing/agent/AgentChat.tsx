import { ClaudeAI } from "developer-icons";
import { Check } from "lucide-react";
import { useRef } from "react";
import { StatusPill } from "@/components/avara/StatusPill";
import { TRAY, WELL } from "@/components/avara/styles";
import { cn } from "@/lib/utils";
import { useInView } from "../useInView";
import { TURNS } from "./turns";
import { useConversation } from "./useConversation";

/** An example chat with an assistant that is connected to a workspace. */
export function AgentChat() {
  const ref = useRef<HTMLDivElement>(null);
  const shown = useConversation(useInView(ref, { threshold: 0.35 }));

  return (
    <div ref={ref} className={TRAY}>
      <div className="flex items-center justify-between gap-3 px-6 pb-2 pt-5">
        <p className="flex items-center gap-2.5 text-[15px] font-medium tracking-tight">
          <ClaudeAI size={16} /> Your AI assistant
        </p>
        <StatusPill status="connected" tone="success" />
      </div>
      <div className="min-h-[400px] space-y-6 px-6 pb-7 pt-4">
        {TURNS.slice(0, shown.turn + 1).map((turn, t) => {
          const live = t === shown.turn;
          const steps = live ? shown.steps : turn.steps.length;
          const chars = live ? shown.chars : turn.answer.length;
          const typing = chars > 0 && chars < turn.answer.length;
          return (
            <div key={turn.ask} className="animate-fade space-y-3">
              <p className={cn(WELL, "ml-auto w-fit max-w-[86%] rounded-2xl rounded-br-md px-4 py-2.5 text-[14px] leading-snug")}>{turn.ask}</p>
              <ul className="space-y-1">
                {turn.steps.slice(0, steps).map((step) => (
                  <li key={step} className="animate-fade flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
                    <Check className="h-3.5 w-3.5 text-primary" /> {step}
                  </li>
                ))}
              </ul>
              {chars > 0 && (
                <p className="max-w-[92%] text-[14.5px] leading-relaxed">
                  {turn.answer.slice(0, chars)}
                  {typing && <span className="ml-0.5 inline-block h-3.5 w-[6px] translate-y-0.5 animate-pulse bg-primary" />}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
