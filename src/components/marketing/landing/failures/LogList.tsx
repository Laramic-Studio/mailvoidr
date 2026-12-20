import { StatusPill } from "@/components/avara/StatusPill";
import { FOCUS, WELL } from "@/components/avara/styles";
import { cn } from "@/lib/utils";
import type { FailureCase } from "./cases";

/** The emails in the log. The open one is highlighted; any of them can be opened. */
export function LogList({ cases, index, onPick }: { cases: FailureCase[]; index: number; onPick: (i: number) => void }) {
  return (
    <ul className="space-y-1" aria-label="Emails">
      {cases.map((item, i) => {
        const open = i === index;
        return (
          <li key={item.id}>
            <button
              type="button"
              aria-pressed={open}
              onClick={() => onPick(i)}
              className={cn(
                "flex w-full items-center justify-between gap-4 rounded-[1.1rem] px-4 py-3 text-left transition-colors duration-300",
                FOCUS,
                open ? WELL : "hover:bg-foreground/[0.03]",
              )}
            >
              <span className="min-w-0">
                <span className={cn("block truncate text-[14px]", open ? "text-foreground" : "text-foreground/80")}>{item.subject}</span>
                <span className="block truncate text-[12.5px] text-muted-foreground">{item.to}</span>
              </span>
              <StatusPill status={item.id} label={item.status} tone={item.statusTone} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
