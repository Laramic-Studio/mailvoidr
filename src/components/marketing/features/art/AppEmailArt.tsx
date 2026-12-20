import { Check } from "lucide-react";
import { TRAY, WELL } from "@/components/avara/styles";
import { cn } from "@/lib/utils";

/** One app email's history, as the email log shows it. Illustrative. */
const STEPS = [
  ["09:41:02", "Accepted", "From your app, by API"],
  ["09:41:02", "Sent", "Handed to the receiving server"],
  ["09:41:03", "Delivered", "In ada@example.com's inbox"],
] as const;

/** An email's steps, ticking in one after the other. */
export function AppEmailArt({ on }: { on: boolean }) {
  return (
    <div className={cn(TRAY, "p-5 sm:p-6")}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="truncate text-[15px] font-medium tracking-tight">Your order is confirmed</p>
        <span
          className={cn(
            "shrink-0 rounded-full px-2.5 py-0.5 text-[12px] transition-colors duration-500",
            on ? "bg-primary/15 text-primary" : "bg-foreground/[0.06] text-muted-foreground",
          )}
          style={{ transitionDelay: on ? "1500ms" : "0ms" }}
        >
          {on ? "Delivered" : "Sending"}
        </span>
      </div>
      <p className="mt-1 text-[12.5px] text-muted-foreground">To ada@example.com</p>

      <ol className="relative mt-5 space-y-1.5">
        {STEPS.map(([time, title, detail], i) => (
          <li
            key={title}
            className={cn(WELL, "flex items-center gap-3 rounded-full py-2 pl-2 pr-4 transition-opacity duration-500", on ? "opacity-100" : "opacity-30")}
            style={{ transitionDelay: `${300 + i * 450}ms` }}
          >
            <span
              className={cn(
                "grid h-6 w-6 shrink-0 place-items-center rounded-full transition-colors duration-500",
                on ? "bg-primary text-white dark:text-black" : "bg-foreground/10 text-transparent",
              )}
              style={{ transitionDelay: `${300 + i * 450}ms` }}
            >
              <Check className="h-3 w-3" strokeWidth={3} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-medium leading-tight">{title}</span>
              <span className="block truncate text-[12px] leading-tight text-muted-foreground">{detail}</span>
            </span>
            <span className="shrink-0 font-code text-[11.5px] tabular-nums text-muted-foreground">{time}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
