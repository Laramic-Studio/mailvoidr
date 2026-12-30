import { ThemeMenu } from "@/components/dashboard/ThemeMenu";
import { MarketingButton } from "@/components/marketing/MarketingButton";
import { AccountMenu } from "./AccountMenu";
import { useHeaderAuth } from "./useHeaderAuth";

/** The right side of the wide navbar: theme, then sign in or account. */
export function HeaderActions() {
  const { user, signedIn, signOut } = useHeaderAuth();

  return (
    <>
      <ThemeMenu />
      {signedIn ? (
        <AccountMenu user={user} onSignOut={signOut} />
      ) : (
        <>
          <MarketingButton to="/login" variant="secondary" size="sm" data-testid="nav-login-link">
            Sign in
          </MarketingButton>
          <MarketingButton to="/register" size="sm" data-testid="nav-get-started-btn">
            Start sending free
          </MarketingButton>
        </>
      )}
    </>
  );
}
