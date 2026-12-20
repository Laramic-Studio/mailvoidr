import { WorkspaceSwitcher } from "@/components/dashboard/WorkspaceSwitcher";
import { SidebarNav } from "./sidebar/SidebarNav";
import { SidebarUsageCard } from "./sidebar/SidebarUsageCard";

/** Workspace on top, pages in the middle, plan usage at the bottom. */
export function DashboardSidebar({ expanded, onNavigate }: { expanded: boolean; onNavigate?: () => void }) {
  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden">
      <div className="flex h-[72px] shrink-0 items-center px-2.5 [[data-mobile-nav]_&]:pr-12">
        <WorkspaceSwitcher expanded={expanded} />
      </div>
      <SidebarNav expanded={expanded} onNavigate={onNavigate} />
      <div className="flex shrink-0 px-2.5 pb-3 pt-2">
        <SidebarUsageCard expanded={expanded} onNavigate={onNavigate} />
      </div>
    </div>
  );
}
