import { Link } from "react-router-dom";
import { useBilling } from "@/hooks/useBilling";
import type { BillingUsageMetric } from "@/types";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

function short(n: number): string {
  if (n >= 1_000_000) return `${+(n / 1_000_000).toFixed(1)}M`;
  if (n >= 10_000) return `${Math.round(n / 1000)}K`;
  if (n >= 1_000) return `${+(n / 1000).toFixed(1)}K`;
  return n.toLocaleString();
}

function pct(m: BillingUsageMetric | undefined): number {
  if (!m || m.limit === null || m.limit <= 0) return 0;
  return Math.min(100, (m.used / m.limit) * 100);
}

function barTone(p: number): string {
  if (p >= 95) return "bg-destructive";
  if (p >= 80) return "bg-amber-500";
  return "bg-primary";
}

function MiniRow({ label, metric }: { label: string; metric: BillingUsageMetric }) {
  return (
    <div className="flex items-center justify-between text-[11.5px]">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-mono tabular-nums text-foreground/80">
        {metric.limit === null ? `${metric.used} / ∞` : `${metric.used} / ${metric.limit}`}
      </span>
    </div>
  );
}

/** Plan usage at the bottom of the sidebar. Links to Billing. */
export function SidebarUsageCard({ expanded, onNavigate }: { expanded: boolean; onNavigate?: () => void }) {
  const { data } = useBilling();
  const usage = data?.usage;
  if (!usage) return null;

  const emails = usage.emails;
  const p = pct(emails);
  const planName = data?.plan?.name ?? "Free";
  const remaining = emails.limit === null ? null : Math.max(0, emails.limit - emails.used);
  const isFree = (data?.plan?.slug ?? "free") === "free";

  if (!expanded) {
    // Collapsed: a small ring showing email usage.
    const r = 13;
    const c = 2 * Math.PI * r;
    return (
      <Tooltip delayDuration={0}>
        <TooltipTrigger asChild>
          <Link
            to="/dashboard/billing"
            onClick={onNavigate}
            aria-label="Plan usage"
            className="grid h-9 w-9 place-items-center rounded-md hover:bg-accent/60"
          >
            <svg width="32" height="32" viewBox="0 0 32 32" className="-rotate-90">
              <circle cx="16" cy="16" r={r} fill="none" strokeWidth="3" className="stroke-border" />
              <circle
                cx="16"
                cy="16"
                r={r}
                fill="none"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={c}
                strokeDashoffset={c - (p / 100) * c}
                className={cn(p >= 95 ? "stroke-destructive" : p >= 80 ? "stroke-amber-500" : "stroke-primary")}
              />
            </svg>
          </Link>
        </TooltipTrigger>
        <TooltipContent side="right">
          {planName} · {emails.limit === null ? `${short(emails.used)} emails sent` : `${short(emails.used)} / ${short(emails.limit)} emails`}
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <div className="w-full rounded-lg border border-border bg-card p-3" data-testid="sidebar-usage-card">
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-medium">{planName} plan</span>
        <span className="font-mono text-[10.5px] text-muted-foreground">this month</span>
      </div>

      <div className="mt-2.5 flex items-baseline justify-between">
        <span className="text-[11.5px] text-muted-foreground">Emails</span>
        <span className="font-mono text-[11.5px] tabular-nums">
          {short(emails.used)}
          {emails.limit !== null && <span className="text-muted-foreground"> / {short(emails.limit)}</span>}
        </span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full rounded-full transition-[width] duration-500", barTone(p))} style={{ width: `${Math.max(p, 2)}%` }} />
      </div>
      {remaining !== null && (
        <p className="mt-1.5 text-[11px] text-muted-foreground">{remaining.toLocaleString()} left</p>
      )}

      <div className="mt-2.5 space-y-1 border-t border-border pt-2.5">
        <MiniRow label="Domains" metric={usage.domains} />
        <MiniRow label="Virtual inboxes" metric={usage.virtual_inboxes} />
        <MiniRow label="Team members" metric={usage.team_members} />
      </div>

      <Link
        to="/dashboard/billing"
        onClick={onNavigate}
        className={cn(
          "mt-3 flex h-7 w-full items-center justify-center rounded-md text-[12px] font-medium transition-colors",
          isFree || p >= 80
            ? "bg-primary text-primary-foreground hover:bg-primary/90"
            : "border border-border hover:bg-accent",
        )}
      >
        {isFree ? "Upgrade" : "Manage plan"}
      </Link>
    </div>
  );
}
