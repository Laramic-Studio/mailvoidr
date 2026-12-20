import { WELL } from "@/components/avara/styles";
import { cn } from "@/lib/utils";

const INBOXES = [["sign-up test", "7 days"], ["checkout test", "1 day"], ["password reset", "30 days"]] as const;

/** Throwaway inboxes; one of them has just received something. */
export function InboxesArt({ on }: { on: boolean }) {
  return (
    <ul className="space-y-2">
      {INBOXES.map(([name, life], i) => {
        const fresh = on && i === 1;
        return (
          <li key={name} className={cn(WELL, "flex items-center justify-between rounded-full px-4 py-2.5 text-[13px]")}>
            {name}
            <span className={cn("transition-colors delay-500 duration-500", fresh ? "font-medium text-emerald-700 dark:text-primary" : "text-muted-foreground")}>
              {fresh ? "New email" : life}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
