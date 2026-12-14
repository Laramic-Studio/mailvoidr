import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";

/**
 * Dark, flat shell for the steps right after sign-up (onboarding, workspace picker).
 * Same look as the auth screens and marketing site: black page, #1f1f1f rules,
 * #161616 cards. `auth-scope` gives the shared heading and submit button styles.
 */
export function OnboardingShell({
  right,
  backdrop = false,
  children,
}: {
  right?: ReactNode;
  /** Faint grid behind the content, fading out from the top centre. Header loses its rule. */
  backdrop?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="auth-scope dark grain relative flex min-h-screen flex-col bg-black text-foreground">
      {backdrop ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_70%_55%_at_50%_0%,black_20%,transparent_75%)]"
        />
      ) : null}
      <header className={`relative flex h-16 items-center justify-between px-6 sm:px-10 ${backdrop ? "" : "border-b border-[#1f1f1f]"}`}>
        <Logo />
        <div className="flex items-center gap-4">{right}</div>
      </header>
      <main className="relative flex-1">{children}</main>
    </div>
  );
}

/** Flat card used on these screens. */
export const shellCardClass = "rounded-xl border border-[#2b2b2b] bg-[#161616]";
