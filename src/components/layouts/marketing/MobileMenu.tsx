import { LayoutDashboard, Menu } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { PillButton } from "@/components/avara/PillButton";
import { Logo } from "@/components/Logo";
import { MarketingButton } from "@/components/marketing/MarketingButton";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { MARKETING_HEADER_NAV, PRODUCT_MENU } from "@/content/marketing/nav";

const LINK = "rounded-full px-4 py-2.5 text-[15px] text-muted-foreground transition-colors duration-300 hover:bg-foreground/[0.05] hover:text-foreground";

/** The whole menu in a side sheet, for phones. */
export function MobileMenu({ signedIn, onSignOut, className }: { signedIn: boolean; onSignOut: () => void; className?: string }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <PillButton icon={Menu} data-testid="nav-mobile-menu" aria-label="Open menu" className={className} />
      </SheetTrigger>
      <SheetContent side="right" className="w-[min(88vw,340px)] overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="text-left">
            <Logo />
          </SheetTitle>
        </SheetHeader>
        <nav aria-label="Product" className="mt-6 flex flex-col">
          {PRODUCT_MENU.map(({ title, to }) => (
            <Link key={title} to={to} onClick={close} className={LINK}>{title}</Link>
          ))}
        </nav>
        <nav aria-label="Main" className="mt-3 flex flex-col border-t border-border pt-3">
          {MARKETING_HEADER_NAV.map(({ to, label }) => (
            <Link key={to} to={to} onClick={close} className={LINK}>{label}</Link>
          ))}
        </nav>
        <div className="mt-5 flex flex-col gap-2 border-t border-border pt-5">
          {signedIn ? (
            <>
              <MarketingButton to="/dashboard" onClick={close}>
                <LayoutDashboard className="h-3.5 w-3.5" />
                Dashboard
              </MarketingButton>
              <PillButton className="h-10" onClick={() => { close(); onSignOut(); }}>Sign out</PillButton>
            </>
          ) : (
            <>
              <MarketingButton to="/login" variant="secondary" onClick={close}>Sign in</MarketingButton>
              <MarketingButton to="/register" onClick={close}>Start sending free</MarketingButton>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
