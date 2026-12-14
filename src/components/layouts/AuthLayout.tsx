import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Logo } from "@/components/Logo";
import { AuthShowcase } from "@/components/auth/AuthShowcase";

interface AuthLayoutProps {
  children: React.ReactNode;
  side?: "left" | "right";
}

/**
 * Auth screens share the flat marketing look: the form on one side, a product
 * panel on the other (desktop only). The `dark` class pins the theme
 * tokens so shared form components render dark regardless of the app theme.
 */
export function AuthLayout({ children, side = "right" }: AuthLayoutProps) {
  const location = useLocation();

  return (
    <div className="auth-scope dark grain grid min-h-screen bg-black text-foreground lg:grid-cols-[1fr_1.05fr]">
      <div className={`relative flex flex-col px-6 py-8 sm:px-10 lg:px-14 ${side === "right" ? "" : "order-2"}`}>
        <div className="flex items-center justify-between">
          <Logo />
          <Link to="/" className="text-[13px] text-white/45 transition-colors hover:text-white">
            ← Back to site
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
        <div className="flex items-center justify-between text-[12px] text-white/35">
          <span>© 2026 Mailvoidr</span>
          <div className="flex items-center gap-5 font-code text-[11px]">
            <Link to="/docs" className="transition-colors hover:text-white">Docs</Link>
            <Link to="/status" className="transition-colors hover:text-white">Status</Link>
            <Link to="/contact" className="transition-colors hover:text-white">Help</Link>
          </div>
        </div>
      </div>

      <div
        className={`relative hidden border-[#1f1f1f] bg-[#0b0b0b] lg:flex ${side === "right" ? "order-2 border-l" : "border-r"}`}
      >
        <AuthShowcase />
      </div>
    </div>
  );
}
