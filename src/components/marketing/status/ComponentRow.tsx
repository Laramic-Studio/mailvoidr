import { useState } from "react";
import { StatusPill } from "@/components/avara/StatusPill";
import { HEALTH_LABEL } from "@/content/marketing/status";
import { cn } from "@/lib/utils";
import type { ServiceHealth, StatusComponent, StatusDay } from "@/types/status";

export const HEALTH_TONE = { operational: "success", degraded: "warn", down: "error", unknown: "neutral" } as const;

const BAR: Record<ServiceHealth, string> = {
  operational: "bg-primary",
  degraded: "bg-amber-500",
  down: "bg-rose-500",
  unknown: "bg-foreground/[0.08]",
};

/** Days shown on small screens; the rest appear from sm up. */
const MOBILE_DAYS = 30;

const dayLabel = (iso: string) => new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(`${iso}T00:00:00`));

function describeDay(day: StatusDay): string {
  if (day.status === "unknown") return `${dayLabel(day.date)} · No data`;
  const share = day.uptime === null ? "" : ` · ${day.uptime}% of checks passed`;
  return `${dayLabel(day.date)} · ${HEALTH_LABEL[day.status]}${share}`;
}

/** One part of the service: name, how it is now, and a bar for each of the last 90 days. */
export function ComponentRow({ component }: { component: StatusComponent }) {
  const [hovered, setHovered] = useState<StatusDay | null>(null);
  const firstMobile = component.days.length - MOBILE_DAYS;

  return (
    <li data-testid={`status-component-${component.id}`} className="px-4 py-5 sm:px-6">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="text-[15px] font-medium">{component.name}</div>
          <div className="mt-0.5 text-[13px] text-muted-foreground">{component.description}</div>
        </div>
        <StatusPill status={component.status} label={HEALTH_LABEL[component.status]} tone={HEALTH_TONE[component.status]} />
      </div>

      <div className="mt-4 flex h-8 items-stretch gap-[2px]" onMouseLeave={() => setHovered(null)}>
        {component.days.map((day, i) => (
          <button
            key={day.date}
            type="button"
            aria-label={describeDay(day)}
            onMouseEnter={() => setHovered(day)}
            onFocus={() => setHovered(day)}
            onClick={() => setHovered(day)}
            className={cn(
              "min-w-0 flex-1 rounded-[2px] outline-none transition-opacity hover:opacity-70 focus-visible:ring-2 focus-visible:ring-ring/50",
              BAR[day.status],
              i < firstMobile && "hidden sm:block",
            )}
          />
        ))}
      </div>

      <div className="mt-2 flex items-center justify-between gap-3 text-[12px] text-muted-foreground">
        {hovered ? (
          <span className="text-foreground">{describeDay(hovered)}</span>
        ) : (
          <>
            <span>
              <span className="sm:hidden">30 days ago</span>
              <span className="hidden sm:inline">90 days ago</span>
            </span>
            <span>{component.uptime === null ? "Uptime not measured yet" : `${component.uptime}% uptime`}</span>
            <span>Today</span>
          </>
        )}
      </div>
    </li>
  );
}
