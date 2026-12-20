import { useState } from "react";
import { ChevronUp } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { PillLink } from "@/components/avara/PillLink";
import { FOCUS } from "@/components/avara/styles";
import { useBilling } from "@/hooks/useBilling";
import { cn } from "@/lib/utils";
import { RailTooltip } from "./RailTooltip";

const short = (n: number) => n.toLocaleString("en", { notation: "compact", maximumFractionDigits: 1 });

const RING = 2 * Math.PI * 13;

function tone(percent: number) {
  if (percent >= 95) return { bar: "bg-rose-600", ring: "stroke-rose-600" };
  if (percent >= 80) return { bar: "bg-amber-500", ring: "stroke-amber-500" };
  return { bar: "bg-primary", ring: "stroke-primary" };
}

/** What the plan allows and how much is used, at the bottom of the sidebar. A ring while the sidebar is closed. */
export function SidebarUsageCard({ expanded, onNavigate }: { expanded: boolean; onNavigate?: () => void }) {
  const { data } = useBilling();
  const { pathname } = useLocation();
  // Closed, so the pages above keep their room. Billing sends people here for their usage.
  const [open, setOpen] = useState(pathname === "/dashboard/billing");
  const usage = data?.usage;
  if (!usage) return null;

  const emails = usage.emails;
  const rows = [
    ["Emails this month", emails],
    ["Domains", usage.domains],
    ["Virtual inboxes", usage.virtual_inboxes],
    ["Team members", usage.team_members],
  ] as const;

  const { used, limit } = emails;
  const percent = limit ? Math.min(100, (used / limit) * 100) : 0;
  const colors = tone(percent);
  const planName = data?.plan?.name ?? "Free";
  const isFree = (data?.plan?.slug ?? "free") === "free";
  const summary = limit === null ? `${short(used)} emails sent` : `${short(used)} of ${short(limit)} emails`;

  if (!expanded) {
    return (
      <RailTooltip text={`${planName} plan · ${summary}`}>
        <Link to="/dashboard/billing" aria-label={`Plan usage: ${summary}`} className={cn("grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-foreground/[0.05]", FOCUS)}>
          <svg width="30" height="30" viewBox="0 0 32 32" className="-rotate-90" aria-hidden>
            <circle cx="16" cy="16" r="13" fill="none" strokeWidth="3" className="stroke-foreground/10" />
            <circle cx="16" cy="16" r="13" fill="none" strokeWidth="3" strokeLinecap="round" strokeDasharray={RING} strokeDashoffset={RING * (1 - percent / 100)} className={colors.ring} />
          </svg>
        </Link>
      </RailTooltip>
    );
  }

  return (
    <div data-testid="sidebar-usage-card" className="w-full min-w-[220px] rounded-[1.35rem] bg-card px-3.5 py-3 shadow-[0_1px_2px_rgb(0_0_0/0.04)] ring-1 ring-black/[0.04] dark:bg-white/[0.04] dark:ring-border/60">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="sidebar-usage-details"
          data-testid="sidebar-usage-toggle"
          onClick={() => setOpen(!open)}
          className={cn("group flex h-8 min-w-0 flex-1 items-center gap-1.5 rounded-full text-left text-[13px] font-medium", FOCUS)}
        >
          <span className="truncate">{planName} plan</span>
          <ChevronUp aria-hidden className={cn("h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:text-foreground", open && "rotate-180")} />
        </button>
        <span onClick={onNavigate}>
          <PillLink small to="/dashboard/billing" tone={isFree || percent >= 80 ? "primary" : undefined}>
            {isFree ? "Upgrade" : "Manage"}
          </PillLink>
        </span>
      </div>
      {limit !== null && (
        <div role="img" aria-label={summary} title={summary} className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/[0.07]">
          <div className={cn("h-full rounded-full transition-[width] duration-500", colors.bar)} style={{ width: `${used > 0 ? Math.max(percent, 2) : 0}%` }} />
        </div>
      )}
      <div id="sidebar-usage-details" className={cn("grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none", open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]")}>
        <dl className="min-h-0 space-y-1 overflow-hidden text-[12.5px] text-muted-foreground">
          {rows.map(([label, metric], index) => (
            <div key={label} className={cn("flex justify-between gap-2", index === 0 && "pt-2.5")}>
              <dt>{label}</dt>
              <dd className="tabular-nums text-foreground/80">{metric.limit === null ? short(metric.used) : `${short(metric.used)} of ${short(metric.limit)}`}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
