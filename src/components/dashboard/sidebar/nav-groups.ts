import { LayoutDashboardIcon } from "@/components/icons/layout-dashboard";
import { Bot, ClipboardList, LifeBuoy, Mails, Megaphone, ScrollText } from "lucide-react";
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
import type { AnimatedIcon } from "@/components/icons/types";

export interface NavItemConfig {
  to: string;
  icon: AnimatedIcon;
  label: string;
  end?: boolean;
  /** The plan feature this page needs. */
  feature?: string;
}

export interface NavGroup {
  label?: string;
  items: NavItemConfig[];
}

const AudiencesIcon = createNavIcon(Mails);
const FormsIcon = createNavIcon(ClipboardList);
const CampaignsIcon = createNavIcon(Megaphone);
const AuditLogIcon = createNavIcon(ScrollText);
const McpIcon = createNavIcon(Bot);
const SupportIcon = createNavIcon(LifeBuoy);

/**
 * The dashboard's pages in one list, grouped by what you're doing.
 * A group with no label sits at the top on its own.
 */
export const NAV_GROUPS: NavGroup[] = [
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
      { to: "/dashboard/support", icon: SupportIcon, label: "Support" },
    ],
  },
];

/** Pages that are not in the sidebar, for the trail in the header. */
const UNLISTED = [{ group: "Sending", to: "/dashboard/send", label: "Send email" }];

/** Where a page sits in the sidebar: its group, its name, and the list it belongs to. */
export function findNavPage(pathname: string): { group?: string; label: string; to: string } | null {
  const pages = NAV_GROUPS.flatMap((group) => group.items.map((item) => ({ ...item, group: group.label })));
  return [...pages, ...UNLISTED].find(({ to, ...page }) => pathname === to || (!("end" in page && page.end) && pathname.startsWith(`${to}/`))) ?? null;
}
