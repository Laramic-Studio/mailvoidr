import { Menu } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ThemeMenu } from "@/components/dashboard/ThemeMenu";
import { AccountMenu } from "@/components/layouts/marketing/AccountMenu";
import { Logo } from "@/components/Logo";
import { MarketingButton } from "@/components/marketing/MarketingButton";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { DocsSearch, DocsSearchMobile } from "./DocsSearch";
import { DocsSidebarNav } from "./DocsSidebarNav";
import { ROUND_ICON } from "./styles";

/** The docs top bar: guides menu on phones, search, theme and account. */
export function DocsHeader() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const navigate = useNavigate();
  const [navOpen, setNavOpen] = useState(false);
  const signedIn = isAuthenticated && !isLoading;

  async function signOut() {
    await logout();
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-border bg-background/75 backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Sheet open={navOpen} onOpenChange={setNavOpen}>
            <SheetTrigger className={cn(ROUND_ICON, "md:hidden")} aria-label="Open the list of guides">
              <Menu className="h-4 w-4" />
            </SheetTrigger>
            <SheetContent side="left" className="w-[min(88vw,300px)] overflow-y-auto">
              <SheetHeader>
                <SheetTitle className="text-left">
                  <Logo />
                </SheetTitle>
              </SheetHeader>
              <div className="mt-6">
                <DocsSidebarNav onNavigate={() => setNavOpen(false)} />
              </div>
            </SheetContent>
          </Sheet>
          <Logo className="text-lg" />
          <Link to="/docs" className="hidden rounded-full px-3 py-1.5 text-[14.5px] text-muted-foreground transition-colors hover:text-foreground md:inline-flex">
            Docs
          </Link>
        </div>

        <div className="hidden max-w-md flex-1 md:flex">
          <DocsSearch />
        </div>

        <div className="flex items-center gap-2">
          <DocsSearchMobile />
          <ThemeMenu />
          {signedIn ? (
            <AccountMenu user={user} onSignOut={signOut} />
          ) : (
            <>
              <MarketingButton to="/login" variant="secondary" size="sm" className="hidden sm:inline-flex">
                Sign in
              </MarketingButton>
              <MarketingButton to="/register" size="sm">
                Start free
              </MarketingButton>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
