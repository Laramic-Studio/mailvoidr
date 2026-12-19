import { type ReactNode, useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useIsFetching } from "@tanstack/react-query";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import {
  SIDEBAR_EASE,
  SIDEBAR_TRANSITION_MS,
} from "@/components/dashboard/sidebar-constants";
import {
  GlobalSearchDialog,
  GlobalSearchTrigger,
  useGlobalSearchShortcut,
} from "@/components/dashboard/GlobalSearchDialog";
import { DashboardHeaderBreadcrumb } from "@/components/dashboard/DashboardHeaderBreadcrumb";
import { NotificationBell } from "@/components/dashboard/NotificationBell";
import { Menu, PanelLeft, PanelLeftClose } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useEmailSearchEnabled } from "@/hooks/useBilling";
import { workspaceInitials } from "@/hooks/useWorkspaces";
import { useUiStore } from "@/stores/ui-store";
import { NewsletterImportWatcher } from "@/components/newsletter/NewsletterImportWatcher";
import { followWorkspaceFromOtherTabs } from "@/lib/enter-workspace";
import { cn } from "@/lib/utils";
import { WorkspaceTwoFactorBanner } from "@/components/dashboard/WorkspaceTwoFactorBanner";
import { UserAvatar } from "@/components/BoringAvatar";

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
  const nav = useNavigate();
  const { user, logout } = useAuth();
  const emailSearchEnabled = useEmailSearchEnabled();
  const hydrated = useUiStore((s) => s.hydrated);
  const sidebarCollapsed = useUiStore((s) => s.sidebarCollapsed);
  const hydrate = useUiStore((s) => s.hydrate);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  // Only first loads (no cached data yet) — background refetches and polling stay quiet.
  const initialLoads = useIsFetching({
    predicate: (query) => query.state.status === "pending",
  });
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

  async function handleLogout() {
    await logout();
    nav("/login");
  }

  const collapsed = !hydrated || sidebarCollapsed;
  const expanded = !collapsed;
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
      <div className="flex h-screen overflow-hidden bg-background lg:bg-card">
        <aside
          className={cn(
            "hidden h-full shrink-0 flex-col overflow-hidden bg-card lg:flex",
            "transition-[width] ease-[var(--sidebar-ease)] will-change-[width]",
            expanded ? "w-[240px]" : "w-[52px]",
          )}
          style={{
            ["--sidebar-ease" as string]: SIDEBAR_EASE,
            transitionDuration: `${SIDEBAR_TRANSITION_MS}ms`,
          }}
        >
          <DashboardSidebar expanded={expanded} />
        </aside>

        <div className="flex flex-col flex-1 min-w-0 min-h-0 overflow-hidden bg-background lg:my-2 lg:mr-2 lg:rounded-xl lg:border lg:border-border lg:shadow-sm">
          <header className="relative z-30 flex items-center justify-between gap-4 px-4 border-b h-14 shrink-0 border-border bg-background/80 backdrop-blur lg:px-8">
            <div className="flex items-center flex-1 max-w-md gap-3">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <button
                    type="button"
                    data-testid="mobile-nav-toggle"
                    className="inline-flex items-center justify-center w-8 h-8 transition-colors border rounded-md border-border text-muted-foreground hover:bg-accent hover:text-foreground lg:hidden"
                    aria-label="Open navigation"
                  >
                    <Menu className="w-4 h-4" />
                  </button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[280px] p-0">
                  <DashboardSidebar
                    expanded
                    onNavigate={() => setMobileOpen(false)}
                  />
                </SheetContent>
              </Sheet>

              <button
                type="button"
                onClick={toggleSidebar}
                data-testid={expanded ? "sidebar-collapse" : "sidebar-expand"}
                aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
                className="items-center justify-center hidden w-8 h-8 -ml-2 transition-colors rounded-md shrink-0 text-muted-foreground hover:bg-accent hover:text-foreground lg:inline-flex"
              >
                {expanded ? (
                  <PanelLeftClose className="w-4 h-4" />
                ) : (
                  <PanelLeft className="w-4 h-4" />
                )}
              </button>

              {emailSearchEnabled ? (
                <GlobalSearchTrigger onOpen={openSearch} />
              ) : (
                <DashboardHeaderBreadcrumb />
              )}
            </div>

            <div className="flex items-center gap-2">
              <NotificationBell />
              <DropdownMenu>
                <DropdownMenuTrigger
                  data-testid="user-menu-trigger"
                  className="inline-flex items-center justify-center rounded-full outline-none size-10 shrink-0 focus-visible:ring-1 focus-visible:ring-ring"
                >
                  {user?.avatar_url ? (
                    <Avatar className="w-8 h-8 border border-border">
                      <AvatarImage src={user.avatar_url} alt={user.name} />
                    </Avatar>
                  ) : (
                    <UserAvatar name={user?.email ?? user?.name ?? "user"} size={32} />
                  )}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-1.5">
                    <div className="text-[13px]">{user?.name ?? "Account"}</div>
                    <div className="font-mono text-[11px] text-muted-foreground">
                      {user?.email}
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard/settings">Profile settings</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard/billing">Billing</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard/teams">Team</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/workspaces">Switch workspace</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout}>
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            {initialLoads > 0 ? (
              <div
                aria-hidden
                data-testid="page-loading-bar"
                className="animate-fade pointer-events-none absolute inset-x-0 -bottom-px h-px overflow-hidden"
                style={{ animationDelay: "150ms" }}
              >
                <div className="loading-bar h-full w-full bg-primary" />
              </div>
            ) : null}
          </header>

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
