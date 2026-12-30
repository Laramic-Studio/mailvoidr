import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { ThemeMenu } from "@/components/dashboard/ThemeMenu";
import { MARKETING_MOBILE_NAV } from "@/content/marketing/nav";
import { cn } from "@/lib/utils";
import { useHeaderAuth } from "./useHeaderAuth";

const EASE = [0.22, 1, 0.36, 1] as const;
const TEXT_LINK = "rounded-full px-3 py-2 text-[15px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-primary/50";

/** The phone menu's contents. It has no surface of its own: the notch grows to fit it. */
export function MobileMenuPanel({ id, open, onNavigate }: { id: string; open: boolean; onNavigate: () => void }) {
  const still = useReducedMotion();
  const { signedIn, signOut } = useHeaderAuth();
  const rise = (i: number) => ({
    initial: { opacity: 0, y: still ? 0 : 14 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.45, delay: still ? 0 : 0.08 + i * 0.04, ease: EASE } },
  });

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          id={id}
          data-testid="mobile-menu"
          initial={{ height: 0 }}
          animate={{ height: "auto" }}
          exit={{ height: 0 }}
          transition={{ duration: still ? 0 : 0.5, ease: EASE }}
          className="relative overflow-hidden"
        >
          <motion.div exit={{ opacity: 0, transition: { duration: 0.15 } }} className="max-h-[calc(100svh-84px)] overflow-y-auto overscroll-contain px-2 pb-2">
            <nav aria-label="Main" className="flex flex-col px-3 pt-4">
              {MARKETING_MOBILE_NAV.map(({ to, label }, i) => (
                <motion.div key={to} {...rise(i)}>
                  <NavLink
                    to={to}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        "block rounded-lg py-[9px] text-[27px] leading-tight tracking-[-0.03em] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/50 active:text-foreground",
                        isActive ? "text-foreground" : "text-foreground/65",
                      )
                    }
                  >
                    {label}
                  </NavLink>
                </motion.div>
              ))}
            </nav>
            <motion.div {...rise(MARKETING_MOBILE_NAV.length)} className="mt-7">
              <div className="flex items-center justify-between px-1">
                {signedIn ? (
                  <button type="button" onClick={() => { onNavigate(); void signOut(); }} className={TEXT_LINK}>Sign out</button>
                ) : (
                  <Link to="/login" onClick={onNavigate} className={TEXT_LINK}>Sign in</Link>
                )}
                <ThemeMenu />
              </div>
              <Link
                to={signedIn ? "/dashboard" : "/register"}
                onClick={onNavigate}
                className="mt-3 flex h-[60px] items-center justify-between rounded-[1.35rem] bg-foreground pl-5 pr-3 text-[16px] font-medium text-background outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {signedIn ? "Dashboard" : "Start sending free"}
                <span className="grid h-9 w-9 place-items-center rounded-full bg-[hsl(151_48%_25%)] text-white">
                  <ArrowRight aria-hidden className="h-4 w-4" />
                </span>
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
