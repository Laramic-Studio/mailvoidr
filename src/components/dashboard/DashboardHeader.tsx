import { useState } from "react";
import { useIsFetching } from "@tanstack/react-query";
import { Menu, PanelLeft, PanelLeftClose } from "lucide-react";
import { PillButton } from "@/components/avara/PillButton";
import { DashboardHeaderBreadcrumb } from "@/components/dashboard/DashboardHeaderBreadcrumb";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { GlobalSearchTrigger } from "@/components/dashboard/GlobalSearchDialog";
import { NotificationBell } from "@/components/dashboard/NotificationBell";
import { ThemeMenu } from "@/components/dashboard/ThemeMenu";
import { UserMenu } from "@/components/dashboard/UserMenu";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

/** The bar above every dashboard page: where you are on the left, search and your account on the right. */
export function DashboardHeader({ expanded, onToggleSidebar, onSearch }: { expanded: boolean; onToggleSidebar: () => void; onSearch?: () => void }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  // Only first loads (no cached data yet): background refetches and polling stay quiet.
  const initialLoads = useIsFetching({ predicate: (query) => query.state.status === "pending" });

  return (
    <header className="relative z-30 flex h-16 shrink-0 items-center gap-3 border-b border-border/60 px-4 lg:px-6">
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger asChild>
          <PillButton icon={Menu} data-testid="mobile-nav-toggle" aria-label="Open navigation" className="lg:hidden" />
        </SheetTrigger>
        <SheetContent side="left" className="inset-y-2 left-2 h-auto w-[288px] overflow-hidden rounded-[1.75rem] border border-border/60 bg-[#F4F4F3] p-0 dark:bg-card [&>button]:right-5 [&>button]:top-[28px] [&>button]:z-10 [&>button]:rounded-full" data-mobile-nav="">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">Pages in this workspace</SheetDescription>
          <DashboardSidebar expanded onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      <PillButton
        icon={expanded ? PanelLeftClose : PanelLeft}
        onClick={onToggleSidebar}
        data-testid={expanded ? "sidebar-collapse" : "sidebar-expand"}
        aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
        className="hidden bg-transparent text-muted-foreground hover:text-foreground dark:bg-transparent lg:inline-flex"
      />
      <DashboardHeaderBreadcrumb />

      <div className="ml-auto flex shrink-0 items-center gap-2">
        {onSearch && <GlobalSearchTrigger onOpen={onSearch} />}
        <NotificationBell />
        <ThemeMenu />
        <UserMenu />
      </div>

      {initialLoads > 0 && (
        <div aria-hidden data-testid="page-loading-bar" className="animate-fade pointer-events-none absolute inset-x-0 -bottom-px h-px overflow-hidden" style={{ animationDelay: "150ms" }}>
          <div className="loading-bar h-full w-full bg-primary" />
        </div>
      )}
    </header>
  );
}
