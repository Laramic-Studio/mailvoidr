import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAuth } from "@/hooks/useAuth";
import { useHealth } from "@/hooks/useHealth";
import { workspaceInitials } from "@/hooks/useWorkspaces";
import { MARKETING_HEADER_NAV, MARKETING_NAV, MARKETING_SOCIAL, PRODUCT_MENU } from "@/content/marketing/nav";
import { MarketingButton } from "@/components/marketing/MarketingButton";
import { ProductMenu } from "@/components/marketing/ProductMenu";
import { LayoutDashboard, Menu } from "lucide-react";
import Footer from "./footer";
import { PageFrame } from "@/components/marketing/PageFrame";
import { UserAvatar } from "@/components/BoringAvatar";
import { useSmoothScroll } from "@/components/marketing/landing/useSmoothScroll";
import { useTheme } from "next-themes";
import "@/styles/marketing-light.css";

export function MarketingLayout({
  children,
  immersive = false,
}: {
  children: ReactNode;
  /** Full-bleed dark page with smooth scroll and a floating header (landing page). */
  immersive?: boolean;
}) {
  const { pathname } = useLocation();
  const nav = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  useSmoothScroll(immersive);
  const { resolvedTheme } = useTheme();
  // Immersive pages were built dark; in light theme, marketing-light.css recolours them.
  const light = immersive && resolvedTheme === "light";

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("mkt-light", light);
    return () => root.classList.remove("mkt-light");
  }, [light]);

  useEffect(() => {
    let lastY = window.scrollY;
    function handleScroll() {
      const y = window.scrollY;
      setScrolled(y > 8);
      // Immersive pages tuck the header away while reading down, bring it back on scroll up.
      if (immersive) setHeaderHidden(y > 240 && y > lastY + 2 ? true : y < lastY - 2 ? false : (h) => h);
      lastY = y;
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [immersive]);
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const { data: apiHealthy, isLoading: healthLoading } = useHealth();
  const statusLabel = healthLoading
    ? "Checking API…"
    : apiHealthy
      ? "API operational"
      : "API unreachable";
  const statusClass = apiHealthy
    ? "bg-primary"
    : healthLoading
      ? "bg-muted-foreground"
      : "bg-destructive";

  async function handleLogout() {
    await logout();
    nav("/");
  }

  const showAuthenticatedNav = isAuthenticated && !isLoading;

  return (
    <div
      className={
        immersive
          ? light
            ? "grain flex min-h-screen flex-col bg-background text-foreground"
            : "dark grain flex min-h-screen flex-col bg-black text-foreground"
          : "flex flex-col min-h-screen bg-background text-foreground"
      }
    >
      <header
        className={
          immersive
            ? `fixed inset-x-0 top-0 z-50 h-[72px] border-b transition-[transform,background-color,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                scrolled
                  ? light
                    ? "border-border bg-background/70 backdrop-blur-xl"
                    : "border-white/[0.07] bg-black/55 backdrop-blur-xl"
                  : "border-transparent bg-transparent"
              } ${headerHidden ? "-translate-y-full" : "translate-y-0"}`
            : `sticky top-0 z-40 h-[85px] border-b border-border transition-colors duration-200 ${
                scrolled ? "bg-background/80 backdrop-blur-md" : "bg-background"
              }`
        }
      >
        <div className={immersive ? "mx-auto h-full w-full max-w-[1400px] px-5 md:px-10" : "h-full page-canvas"}>
          <div className={`flex h-full items-center justify-between ${immersive ? "" : "page-inset"}`}>
            <Logo className="text-lg" />
            <div className="flex items-center gap-2">
              <nav aria-label="Main" className="mr-2 hidden items-center gap-0.5 md:flex lg:mr-4">
                <ProductMenu />
                {MARKETING_HEADER_NAV.map((n) => (
                  <NavLink
                    key={n.to}
                    to={n.to}
                    data-testid={`nav-${n.label.toLowerCase()}`}
                    className={({ isActive }) =>
                      `rounded-md px-3 py-1.5 text-[15px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                        isActive || pathname.startsWith(n.to)
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`
                    }
                  >
                    {n.label}
                  </NavLink>
                ))}
              </nav>
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger
                  data-testid="nav-mobile-menu"
                  className="inline-flex items-center justify-center transition-colors border rounded-md cursor-pointer h-9 w-9 border-border text-muted-foreground hover:bg-accent hover:text-foreground md:hidden"
                  aria-label="Open menu"
                >
                  <Menu className="w-4 h-4" />
                </SheetTrigger>
                <SheetContent side="right" className="w-[min(88vw,320px)]">
                  <SheetHeader>
                    <SheetTitle className="text-left">
                      <Logo />
                    </SheetTitle>
                  </SheetHeader>
                  <p className="mt-8 px-3 font-code text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">Product</p>
                  <nav className="mt-2 flex flex-col gap-0.5">
                    {PRODUCT_MENU.map((item) =>
                      item.to ? (
                        <Link
                          key={item.title}
                          to={item.to}
                          onClick={() => setMobileOpen(false)}
                          className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                        >
                          {item.title}
                        </Link>
                      ) : (
                        <span key={item.title} className="flex items-center justify-between px-3 py-2 text-sm text-muted-foreground/70">
                          {item.title}
                          <span className="font-code text-[9px] uppercase tracking-[0.08em] text-amber-200/80">Soon</span>
                        </span>
                      ),
                    )}
                  </nav>
                  <nav className="mt-4 flex flex-col gap-1 border-t border-border pt-4">
                    {MARKETING_HEADER_NAV.map((n) => (
                      <NavLink
                        key={n.to}
                        to={n.to}
                        onClick={() => setMobileOpen(false)}
                        className={({ isActive }) =>
                          `rounded-md px-3 py-2.5 text-sm transition-colors ${
                            isActive || pathname.startsWith(n.to)
                              ? "bg-accent text-foreground"
                              : "text-muted-foreground hover:bg-accent hover:text-foreground"
                          }`
                        }
                      >
                        {n.label}
                      </NavLink>
                    ))}
                  </nav>
                  <div className="flex flex-col gap-2 pt-6 mt-8 border-t border-border">
                    {showAuthenticatedNav ? (
                      <>
                        <MarketingButton to="/dashboard" onClick={() => setMobileOpen(false)}>
                          <LayoutDashboard className="h-3.5 w-3.5" />
                          Dashboard
                        </MarketingButton>
                        <button
                          type="button"
                          onClick={() => {
                            setMobileOpen(false);
                            handleLogout();
                          }}
                          className="rounded border border-border px-4 py-2.5 text-sm text-muted-foreground transition-colors bg-accent hover:text-foreground"
                        >
                          Sign out
                        </button>
                      </>
                    ) : (
                      <>
                        <MarketingButton to="/login" variant="secondary" onClick={() => setMobileOpen(false)}>
                          Sign in
                        </MarketingButton>
                        <MarketingButton to="/register" onClick={() => setMobileOpen(false)}>
                          Start sending free
                        </MarketingButton>
                      </>
                    )}
                  </div>
                </SheetContent>
              </Sheet>
              <ThemeToggle size={immersive ? "sm" : "md"} />
              {showAuthenticatedNav ? (
                <>
                  <MarketingButton to="/dashboard" size="sm" data-testid="nav-dashboard-btn" className="hidden sm:inline-flex">
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    Dashboard
                  </MarketingButton>
                  <DropdownMenu>
                    <DropdownMenuTrigger data-testid="nav-user-menu">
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
                        <div className="text-[13px]">
                          {user?.name ?? "Account"}
                        </div>
                        <div className="font-mono text-[11px] text-muted-foreground">
                          {user?.email}
                        </div>
                      </div>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link to="/dashboard">Dashboard</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/dashboard/settings">Settings</Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleLogout}>
                        Sign out
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <>
                  <MarketingButton to="/login" variant="secondary" size="sm" data-testid="nav-login-link" className="hidden sm:inline-flex">
                    Sign in
                  </MarketingButton>
                  <MarketingButton to="/register" size="sm" data-testid="nav-get-started-btn">
                    Start sending free
                  </MarketingButton>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {immersive ? (
        <>
          <main className="flex-1">{children}</main>
          <div className={light ? "bg-background" : "bg-black"}>
            <Footer
              MARKETING_SOCIAL={MARKETING_SOCIAL}
              statusClass={statusClass}
              statusLabel={statusLabel}
              MARKETING_NAV={MARKETING_NAV}
              apiHealthy={apiHealthy}
              forceDark={!light}
            />
          </div>
        </>
      ) : (
        <div className="flex-1 page-canvas">
          <PageFrame>
            <main>{children}</main>
            <Footer
              MARKETING_SOCIAL={MARKETING_SOCIAL}
              statusClass={statusClass}
              statusLabel={statusLabel}
              MARKETING_NAV={MARKETING_NAV}
              apiHealthy={apiHealthy}
            />
          </PageFrame>
        </div>
      )}
    </div>
  );
}
