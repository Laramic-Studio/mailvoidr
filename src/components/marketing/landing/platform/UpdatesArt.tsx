import { StatusPill } from "@/components/avara/StatusPill";
import { cn } from "@/lib/utils";

const EVENTS = ["delivered", "opened", "bounced"];

/** Updates arriving in someone's app. */
export function UpdatesArt({ on }: { on: boolean }) {
  return (
    <ul className="space-y-3">
      {EVENTS.map((event, i) => (
        <li
          key={event}
          className={cn("flex items-center justify-between transition-[opacity,transform] duration-500", on ? "opacity-100" : "-translate-x-3 opacity-0")}
          style={{ transitionDelay: `${i * 140}ms` }}
        >
          <StatusPill status={event} />
          <span className="text-[12.5px] text-muted-foreground">Your app knows</span>
        </li>
      ))}
    </ul>
  );
}
