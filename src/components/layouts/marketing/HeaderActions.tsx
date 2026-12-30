import { useNavigate } from "react-router-dom";
import { ThemeMenu } from "@/components/dashboard/ThemeMenu";
import { MarketingButton } from "@/components/marketing/MarketingButton";
import { useAuth } from "@/hooks/useAuth";
import { AccountMenu } from "./AccountMenu";
import { MobileMenu } from "./MobileMenu";

/** The right side of the navbar: theme, sign in or account, and the phone menu. */
export function HeaderActions({ menuClassName }: { /** When the phone menu's button shows. */ menuClassName?: string }) {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const navigate = useNavigate();
  const signedIn = isAuthenticated && !isLoading;

  async function signOut() {
    await logout();
    navigate("/");
  }

  return (
    <>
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
      <MobileMenu signedIn={signedIn} onSignOut={signOut} className={menuClassName} />
    </>
  );
}
