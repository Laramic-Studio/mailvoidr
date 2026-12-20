import { NavLink, useNavigate } from "react-router-dom";
import { ThemeMenu } from "@/components/dashboard/ThemeMenu";
import { Logo } from "@/components/Logo";
import { MarketingButton } from "@/components/marketing/MarketingButton";
import { ProductMenu } from "@/components/marketing/ProductMenu";
import { MARKETING_HEADER_NAV } from "@/content/marketing/nav";
import { useAuth } from "@/hooks/useAuth";
import { useHeaderScroll } from "@/hooks/useHeaderScroll";
import { cn } from "@/lib/utils";
import { AccountMenu } from "./AccountMenu";
import { MobileMenu } from "./MobileMenu";

/** The bar across the top. On immersive pages it floats, and tucks away while reading down. */
export function MarketingHeader({ immersive }: { immersive: boolean }) {
  const { scrolled, hidden } = useHeaderScroll(immersive);
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const navigate = useNavigate();
  const signedIn = isAuthenticated && !isLoading;

  async function signOut() {
    await logout();
    navigate("/");
  }

  return (
    <header
      className={cn(
        "inset-x-0 top-0 border-b",
        immersive
          ? "fixed z-50 h-[72px] transition-[transform,background-color,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          : "sticky z-40 h-[85px] transition-colors duration-200",
        immersive && (hidden ? "-translate-y-full" : "translate-y-0"),
        immersive && !scrolled ? "border-transparent" : "border-border",
        scrolled ? "bg-background/75 backdrop-blur-xl" : !immersive && "bg-background",
      )}
    >
      <div className={immersive ? "mx-auto h-full w-full max-w-[1400px] px-5 md:px-10" : "page-canvas h-full"}>
        <div className={cn("flex h-full items-center justify-between", !immersive && "page-inset")}>
          <Logo className="text-lg" />
          <div className="flex items-center gap-2">
            <nav aria-label="Main" className="mr-2 hidden items-center gap-0.5 md:flex lg:mr-4">
              <ProductMenu />
              {MARKETING_HEADER_NAV.map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  data-testid={`nav-${label.toLowerCase()}`}
                  className={({ isActive }) =>
                    cn(
                      "rounded-full px-3.5 py-2 text-[14.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                      isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                    )
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>
            <ThemeMenu />
            {signedIn ? (
              <AccountMenu user={user} onSignOut={signOut} />
            ) : (
              <>
                <MarketingButton to="/login" variant="secondary" size="sm" data-testid="nav-login-link" className="hidden sm:inline-flex">
                  Sign in
                </MarketingButton>
                <MarketingButton to="/register" size="sm" data-testid="nav-get-started-btn">
                  <span className="sm:hidden">Start free</span>
                  <span className="hidden sm:inline">Start sending free</span>
                </MarketingButton>
              </>
            )}
            <MobileMenu signedIn={signedIn} onSignOut={signOut} />
          </div>
        </div>
      </div>
    </header>
  );
}
