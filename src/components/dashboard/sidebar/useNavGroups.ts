import { useMemo } from "react";
import { usePlanFeature } from "@/hooks/useBilling";
import { NAV_GROUPS, type NavGroup, type NavItemConfig } from "./nav-groups";

// When on, paid features stay in the sidebar for free plans with the plan's
// name, linking to Billing, instead of being hidden.
const SHOW_LOCKED_FEATURES = import.meta.env.VITE_SIDEBAR_LOCKED_FEATURES === "true";

/** The cheapest plan that includes each paid feature (matches the plans table). */
const FEATURE_PLAN: Record<string, string> = {
  analytics: "Lite",
  templates: "Lite",
  webhooks: "Lite",
  audit_logs: "Growth",
};

export interface NavEntry extends NavItemConfig {
  /** The plan that unlocks this page. The entry then leads to Billing. */
  lockedPlan?: string;
}

/** The sidebar's pages for the current plan. */
export function useNavGroups(): (NavGroup & { items: NavEntry[] })[] {
  const analytics = usePlanFeature("analytics");
  const templates = usePlanFeature("templates");
  const webhooks = usePlanFeature("webhooks");
  const audit_logs = usePlanFeature("audit_logs");

  return useMemo(() => {
    const unlocked: Record<string, boolean> = { analytics, templates, webhooks, audit_logs };
    const entry = (item: NavItemConfig): NavEntry[] => {
      if (!item.feature || unlocked[item.feature]) return [item];
      if (!SHOW_LOCKED_FEATURES) return [];
      return [{ ...item, to: "/dashboard/billing", lockedPlan: FEATURE_PLAN[item.feature] ?? "Paid" }];
    };
    return NAV_GROUPS.map((group) => ({ ...group, items: group.items.flatMap(entry) })).filter((group) => group.items.length > 0);
  }, [analytics, templates, webhooks, audit_logs]);
}
