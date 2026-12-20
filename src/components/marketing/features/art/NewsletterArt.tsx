import { TRAY, WELL } from "@/components/avara/styles";
import { cn } from "@/lib/utils";

/** Example figures for one newsletter. Illustrative, not live data. */
const RESULTS = [
  { label: "Opened", value: 58 },
  { label: "Clicked", value: 14 },
  { label: "Unsubscribed", value: 0.4 },
] as const;

const SUBJECTS = [
  { label: "A", subject: "Our May update", opened: 41 },
  { label: "B", subject: "Five things we made in May", opened: 58, winner: true },
] as const;

const EASE = "cubic-bezier(0.22,1,0.36,1)";

/** A sent newsletter's report: the subject-line test, then how it did. */
export function NewsletterArt({ on }: { on: boolean }) {
  return (
    <div className={cn(TRAY, "p-5 sm:p-6")}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="truncate text-[15px] font-medium tracking-tight">Five things we made in May</p>
        <span className="shrink-0 text-[12.5px] text-muted-foreground">Sent to 1,240</span>
      </div>

      <div className="mt-4 space-y-1.5">
        {SUBJECTS.map((s, i) => (
          <div key={s.label} className={cn(WELL, "flex items-center gap-3 rounded-full py-2 pl-2 pr-4 text-[13px]")}>
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-card text-[11.5px] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-white/[0.08]">
              {s.label}
            </span>
            <span className="min-w-0 flex-1 truncate">{s.subject}</span>
            <span
              className={cn(
                "shrink-0 tabular-nums transition-[color,opacity] duration-500",
                "winner" in s ? "text-primary" : "text-muted-foreground",
                on ? "opacity-100" : "opacity-0",
              )}
              style={{ transitionDelay: `${300 + i * 250}ms` }}
            >
              {s.opened}% opened{"winner" in s ? " · sent to the rest" : ""}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-5 space-y-3">
        {RESULTS.map((r, i) => (
          <div key={r.label}>
            <div className="flex justify-between text-[12.5px]">
              <span className="text-muted-foreground">{r.label}</span>
              <span className="tabular-nums">{r.value}%</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-foreground/[0.07]">
              <div
                className="h-full rounded-full bg-primary"
                style={{
                  width: on ? `${Math.max(r.value, 1.5)}%` : "0%",
                  transition: `width 1s ${EASE}`,
                  transitionDelay: `${800 + i * 150}ms`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
