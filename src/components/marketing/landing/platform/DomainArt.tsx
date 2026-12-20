import { Check } from "lucide-react";
import { WELL } from "@/components/avara/styles";
import { cn } from "@/lib/utils";

const CHECKS = ["This domain is yours", "Your emails are signed", "We may send for you"];

/** The domain's three checks, ticked one after the other. */
export function DomainArt({ on }: { on: boolean }) {
  return (
    <ul className="space-y-2">
      {CHECKS.map((check, i) => (
        <li key={check} className={cn(WELL, "flex items-center gap-3 rounded-full py-2.5 pl-3 pr-4 text-[13.5px]")}>
          <span
            className={cn("grid h-5 w-5 shrink-0 place-items-center rounded-full transition-colors duration-500", on ? "bg-primary text-white dark:text-black" : "bg-foreground/10 text-transparent")}
            style={{ transitionDelay: `${400 + i * 350}ms` }}
          >
            <Check className="h-3 w-3" strokeWidth={3} />
          </span>
          {check}
        </li>
      ))}
    </ul>
  );
}
