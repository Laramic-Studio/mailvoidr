import type { ReactNode } from "react";
import { useTheme } from "next-themes";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";

/**
 * Shell for the steps right after sign-up (onboarding, workspace picker). Same look as
 * the auth screens: follows the site theme, marketing green, round fields and buttons.
 * `auth-scope` gives the shared heading and submit button styles.
 */
export function OnboardingShell({ right, children }: { right?: ReactNode; children: ReactNode }) {
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme !== "light";

  return (
    <div className={cn("auth-scope mkt-tone relative flex min-h-screen flex-col bg-background text-foreground", dark && "dark grain")}>
      <header className="relative flex h-16 items-center justify-between px-6 sm:px-10">
        <Logo />
        <div className="flex items-center gap-4">{right}</div>
      </header>
      <main className="relative flex-1">{children}</main>
    </div>
  );
}

/** The rounded card used on these screens, like the dashboard's panels. */
export const shellCardClass = "rounded-[1.5rem] bg-card ring-1 ring-black/[0.05] dark:bg-foreground/[0.03] dark:ring-border/60";
