import { useMemo, useRef } from "react";
import { NavLink } from "react-router-dom";
import { LayoutDashboardIcon } from "@/components/icons/layout-dashboard";
import { Bot, ClipboardList, Mails, Megaphone, ScrollText } from "lucide-react";
import { MCP_ENABLED } from "@/lib/mcp";
import { createNavIcon } from "@/components/icons/lucide-nav-icon";
import { InboxIcon } from "@/components/icons/inbox";
import { MailIcon } from "@/components/icons/mail";
import { GlobeIcon } from "@/components/icons/globe";
import { ShieldCheckIcon } from "@/components/icons/shield-check";
import { ChartColumnIncreasingIcon } from "@/components/icons/chart-column-increasing";
import { ListChecksIcon } from "@/components/icons/list-checks";
import { FileCodeIcon } from "@/components/icons/file-code";
import { KeyRoundIcon } from "@/components/icons/key-round";
import { ServerIcon } from "@/components/icons/server";
import { WebhookIcon } from "@/components/icons/webhook";
import { UsersIcon } from "@/components/icons/users";
import { CreditCardIcon } from "@/components/icons/credit-card";
import { SettingsIcon } from "@/components/icons/settings";
import type {
  AnimatedIcon,
  AnimatedIconHandle,
} from "@/components/icons/types";
import { WorkspaceSwitcher } from "@/components/dashboard/WorkspaceSwitcher";
import { SidebarThemeSwitcher } from "@/components/dashboard/SidebarThemeSwitcher";
import { SidebarUsageCard } from "@/components/dashboard/SidebarUsageCard";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { usePlanFeature } from "@/hooks/useBilling";
import {
  SIDEBAR_EASE,
  SIDEBAR_TRANSITION_MS,
} from "@/components/dashboard/sidebar-constants";
import { cn } from "@/lib/utils";

// When on, paid features stay in the sidebar for free plans with a "Paid" tag
// that links to Billing, instead of being hidden.
const SHOW_LOCKED_FEATURES =
  import.meta.env.VITE_SIDEBAR_LOCKED_FEATURES === "true";

/** The cheapest plan that includes each paid feature (matches the plans table). */
const FEATURE_PLAN: Record<string, string> = {
  analytics: "Lite",
  templates: "Lite",
  webhooks: "Lite",
  audit_logs: "Growth",
};

type NavItemConfig = {
  to: string;
  icon: AnimatedIcon;
  label: string;
  end?: boolean;
  feature?: string;
};

const AudiencesIcon = createNavIcon(Mails);
const FormsIcon = createNavIcon(ClipboardList);
const CampaignsIcon = createNavIcon(Megaphone);
const AuditLogIcon = createNavIcon(ScrollText);
const McpIcon = createNavIcon(Bot);

/**
 * The dashboard's pages in one list, grouped by what you're doing.
 * A group with no label sits at the top on its own.
 */
const NAV_GROUPS: { label?: string; items: NavItemConfig[] }[] = [
  {
    items: [{ to: "/dashboard", icon: LayoutDashboardIcon, label: "Overview", end: true }],
  },
  {
    label: "Sending",
    items: [
      { to: "/dashboard/logs", icon: ListChecksIcon, label: "Email logs" },
      { to: "/dashboard/analytics", icon: ChartColumnIncreasingIcon, label: "Analytics", feature: "analytics" },
      { to: "/dashboard/templates", icon: FileCodeIcon, label: "Templates", feature: "templates" },
    ],
  },
  {
    label: "Testing",
    items: [
      { to: "/dashboard/inbox", icon: InboxIcon, label: "Sandbox inbox" },
      { to: "/dashboard/virtual-emails", icon: MailIcon, label: "Virtual emails" },
    ],
  },
  {
    label: "Newsletters",
    items: [
      { to: "/dashboard/campaigns", icon: CampaignsIcon, label: "Campaigns" },
      { to: "/dashboard/audiences", icon: AudiencesIcon, label: "Audiences" },
      { to: "/dashboard/forms", icon: FormsIcon, label: "Signup forms" },
    ],
  },
  {
    label: "Developers",
    items: [
      { to: "/dashboard/api-keys", icon: KeyRoundIcon, label: "API keys" },
      ...(MCP_ENABLED ? [{ to: "/dashboard/mcp", icon: McpIcon, label: "MCP" }] : []),
      { to: "/dashboard/smtp", icon: ServerIcon, label: "SMTP" },
      { to: "/dashboard/webhooks", icon: WebhookIcon, label: "Webhooks", feature: "webhooks" },
      { to: "/dashboard/domains", icon: GlobeIcon, label: "Domains" },
      { to: "/dashboard/ip-whitelist", icon: ShieldCheckIcon, label: "IP whitelist" },
    ],
  },
  {
    label: "Workspace",
    items: [
      { to: "/dashboard/teams", icon: UsersIcon, label: "Team" },
      { to: "/dashboard/audit-log", icon: AuditLogIcon, label: "Audit log", feature: "audit_logs" },
      { to: "/dashboard/billing", icon: CreditCardIcon, label: "Billing" },
      { to: "/dashboard/settings", icon: SettingsIcon, label: "Settings" },
    ],
  },
];

interface DashboardSidebarProps {
  expanded: boolean;
  onNavigate?: () => void;
  className?: string;
}

function NavItem({
  to,
  icon: Icon,
  label,
  end,
  badge,
  tooltip,
  expanded,
  onNavigate,
}: {
  to: string;
  icon: AnimatedIcon;
  label: string;
  end?: boolean;
  badge?: string;
  tooltip?: string;
  expanded: boolean;
  onNavigate?: () => void;
}) {
  const iconRef = useRef<AnimatedIconHandle>(null);
  const link = (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      onMouseEnter={() => iconRef.current?.startAnimation()}
      onMouseLeave={() => iconRef.current?.stopAnimation()}
      data-testid={`side-nav-${label.toLowerCase().replace(/\s+/g, "-")}`}
      className={({ isActive: active }) => {
        // Locked items point at Billing; never mark them active there.
        const isActive = active && !badge;
        return cn(
          "relative flex items-center rounded-md text-[13px] transition-colors duration-150",
          expanded ? "mx-2 h-8 gap-2.5 px-2.5" : "mx-auto h-9 w-9 justify-center",
          isActive
            ? "bg-accent font-medium text-foreground"
            : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
        );
      }}
    >
      {({ isActive: active }) => {
        const isActive = active && !badge;
        return (
          <>
            {isActive && (
              <span
                aria-hidden
                className="nav-indicator absolute -left-2 top-1/2 -mt-2 h-4 w-[2px] rounded-full bg-primary"
              />
            )}
            <Icon
              ref={iconRef}
              size={16}
              className={cn("shrink-0 transition-colors duration-150", isActive && "text-primary")}
            />
            {expanded && (
              <>
                <span className="min-w-0 flex-1 truncate">{label}</span>
                {badge && (
                  <span className="shrink-0 rounded border border-border px-1.5 font-mono text-[10px] text-muted-foreground">
                    {badge}
                  </span>
                )}
              </>
            )}
          </>
        );
      }}
    </NavLink>
  );

  if (expanded) return <li>{link}</li>;

  return (
    <li className="flex w-full justify-center">
      <Tooltip delayDuration={0}>
        <TooltipTrigger asChild>{link}</TooltipTrigger>
        <TooltipContent side="right">{tooltip ?? label}</TooltipContent>
      </Tooltip>
    </li>
  );
}

export function DashboardSidebar({
  expanded,
  onNavigate,
  className,
}: DashboardSidebarProps) {
  const hasAnalytics = usePlanFeature("analytics");
  const hasTemplates = usePlanFeature("templates");
  const hasWebhooks = usePlanFeature("webhooks");
  const hasAuditLogs = usePlanFeature("audit_logs");

  const featureFlags = useMemo(
    () => ({
      analytics: hasAnalytics,
      templates: hasTemplates,
      webhooks: hasWebhooks,
      audit_logs: hasAuditLogs,
    }),
    [hasAnalytics, hasTemplates, hasWebhooks, hasAuditLogs],
  );

  const groups = useMemo(
    () =>
      NAV_GROUPS.map((group) => ({
        ...group,
        items: group.items.flatMap((item) => {
          if (!item.feature) return [item];
          if (featureFlags[item.feature as keyof typeof featureFlags]) return [item];
          if (!SHOW_LOCKED_FEATURES) return [];
          return [
            {
              ...item,
              to: "/dashboard/billing",
              end: true,
              badge: FEATURE_PLAN[item.feature] ?? "Paid",
              tooltip: `${item.label} is on the ${FEATURE_PLAN[item.feature] ?? "paid"} plan and up`,
            },
          ];
        }),
      })).filter((group) => group.items.length > 0),
    [featureFlags],
  );

  const fade = `${SIDEBAR_TRANSITION_MS}ms ${SIDEBAR_EASE}`;

  return (
    <div
      className={cn("flex h-full min-h-0 w-full flex-col overflow-hidden", className)}
      style={{ ["--sidebar-ease" as string]: SIDEBAR_EASE }}
    >
      {/* Workspace switcher */}
      <div className={cn("flex h-14 shrink-0 items-center justify-center", expanded ? "px-2.5" : "px-0")}>
        <WorkspaceSwitcher expanded={expanded} />
      </div>

      {/* Nav */}
      <nav className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden py-2 scrollbar-none">
        {groups.map((group, index) => (
          <div key={group.label ?? "top"} className={cn(index > 0 && (expanded ? "mt-5" : "mt-2"))}>
            {/* Collapsed: a short rule between groups. Open: the group's name. */}
            {index > 0 && !expanded ? (
              <div aria-hidden className="mx-auto mb-2 h-px w-5 bg-border" />
            ) : null}
            {group.label ? (
              <div
                className="overflow-hidden whitespace-nowrap px-[18px] text-[11.5px] font-medium text-muted-foreground/70"
                style={{
                  marginBottom: expanded ? 4 : 0,
                  opacity: expanded ? 1 : 0,
                  maxHeight: expanded ? 20 : 0,
                  transition: `opacity ${fade}, max-height ${fade}, margin-bottom ${fade}`,
                }}
              >
                {group.label}
              </div>
            ) : null}
            <ul className={cn("space-y-px", !expanded && "flex w-full flex-col items-center gap-0.5 space-y-0")}>
              {group.items.map((item) => (
                <NavItem key={item.to} {...item} expanded={expanded} onNavigate={onNavigate} />
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer: plan usage + theme switcher */}
      <div className={cn("flex shrink-0 flex-col items-center gap-2 py-2.5", expanded ? "px-2.5" : "px-0")}>
        <SidebarUsageCard expanded={expanded} onNavigate={onNavigate} />
        <SidebarThemeSwitcher expanded={expanded} />
      </div>
    </div>
  );
}
