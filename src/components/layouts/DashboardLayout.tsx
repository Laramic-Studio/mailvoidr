import { type ReactNode, useCallback, useEffect, useState } from "react";
import { SOFT } from "@/components/avara/styles";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { GlobalSearchDialog, useGlobalSearchShortcut } from "@/components/dashboard/GlobalSearchDialog";
import { WorkspaceTwoFactorBanner } from "@/components/dashboard/WorkspaceTwoFactorBanner";
import { NewsletterImportWatcher } from "@/components/newsletter/NewsletterImportWatcher";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEmailSearchEnabled } from "@/hooks/useBilling";
import { followWorkspaceFromOtherTabs } from "@/lib/enter-workspace";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui-store";

export function DashboardLayout({
  children,
  flush = false,
  chrome = "default",
}: {
  children: ReactNode;
  flush?: boolean;
  /** `editor` hides sidebar + top nav so a page can own the full viewport. */
  chrome?: "default" | "editor";
}) {
  const emailSearchEnabled = useEmailSearchEnabled();
  const hydrated = useUiStore((s) => s.hydrated);
  const sidebarCollapsed = useUiStore((s) => s.sidebarCollapsed);
  const hydrate = useUiStore((s) => s.hydrate);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const [searchOpen, setSearchOpen] = useState(false);
  const openSearch = useCallback(() => {
    if (emailSearchEnabled) {
      setSearchOpen(true);
    }
  }, [emailSearchEnabled]);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => followWorkspaceFromOtherTabs(), []);

  useGlobalSearchShortcut(
    openSearch,
    emailSearchEnabled && chrome !== "editor",
  );

  const expanded = hydrated && !sidebarCollapsed;
  const isEditorChrome = chrome === "editor";

  if (isEditorChrome) {
    return (
      <TooltipProvider delayDuration={0}>
        <div className="flex flex-col h-screen overflow-hidden bg-background">
          <WorkspaceTwoFactorBanner />
          <div
            className="flex flex-col flex-1 min-h-0 overflow-hidden"
            data-testid="dashboard-main"
          >
            {children}
          </div>
        </div>
      </TooltipProvider>
    );
  }

  return (
    <TooltipProvider delayDuration={0}>
      <div className="flex h-screen overflow-hidden bg-background lg:bg-[#F4F4F3] lg:dark:bg-card">
        <aside className={cn("hidden h-full shrink-0 overflow-hidden transition-[width] duration-500 motion-reduce:transition-none lg:block", SOFT, expanded ? "w-[256px]" : "w-[60px]")}>
          <DashboardSidebar expanded={expanded} />
        </aside>

        <div className="flex flex-col flex-1 min-w-0 min-h-0 overflow-hidden bg-background lg:my-2 lg:mr-2 lg:rounded-[1.75rem] lg:shadow-[0_1px_2px_rgb(0_0_0/0.04)] lg:ring-1 lg:ring-black/[0.05] lg:dark:ring-border/60">
          <DashboardHeader expanded={expanded} onToggleSidebar={toggleSidebar} onSearch={emailSearchEnabled ? openSearch : undefined} />

          <main
            className={cn(
              "min-h-0 flex-1 overflow-y-auto",
              flush ? "flex flex-col p-0" : "px-4 py-6 lg:px-8 lg:py-8",
            )}
            data-testid="dashboard-main"
          >
            <div className={flush ? "px-4 " : undefined}>
              <WorkspaceTwoFactorBanner />
            </div>
            <div className="page-enter contents">{children}</div>
          </main>
        </div>
      </div>
      <GlobalSearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
      <NewsletterImportWatcher />
    </TooltipProvider>
  );
}
