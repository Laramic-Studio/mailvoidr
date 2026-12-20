import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "next-themes";
import { Logo } from "@/components/Logo";
import { AuthShowcase } from "@/components/auth/AuthShowcase";
import { cn } from "@/lib/utils";

interface AuthLayoutProps {
  children: React.ReactNode;
  side?: "left" | "right";
}

/**
 * Auth screens share the marketing site's look: the form on one side, our mark on a
 * rounded panel on the other (desktop only). Follows the site theme, like the homepage.
 */
export function AuthLayout({ children, side = "right" }: AuthLayoutProps) {
  const location = useLocation();
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme !== "light";

  return (
    <div className={cn("auth-scope mkt-tone grid min-h-screen bg-background text-foreground lg:grid-cols-[1fr_1.05fr]", dark && "dark grain")}>
      <div className={cn("relative flex flex-col px-6 py-7 sm:px-10 lg:px-14", side === "left" && "order-2")}>
        <div className="flex items-center justify-between">
          <Logo />
          <Link to="/" className="text-[13.5px] text-muted-foreground transition-colors hover:text-foreground">
            Back to site
          </Link>
        </div>
        <div className="flex flex-1 items-center py-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto w-full max-w-[400px]"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="flex items-center justify-between text-[12.5px] text-muted-foreground">
          <span>© 2026 Mailvoidr</span>
          <div className="flex items-center gap-5">
            <Link to="/docs" className="transition-colors hover:text-foreground">Docs</Link>
            <Link to="/status" className="transition-colors hover:text-foreground">Status</Link>
            <Link to="/contact" className="transition-colors hover:text-foreground">Help</Link>
          </div>
        </div>
      </div>

      <div className={cn("relative hidden p-3 lg:flex", side === "right" ? "order-2" : "")}>
        <div className="flex w-full rounded-[1.75rem] bg-foreground/[0.03] ring-1 ring-border/60">
          <AuthShowcase />
        </div>
      </div>
    </div>
  );
}
