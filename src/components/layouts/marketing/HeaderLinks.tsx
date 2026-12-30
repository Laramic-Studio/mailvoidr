import { NavLink } from "react-router-dom";
import { ProductMenuButton } from "@/components/marketing/product-menu/ProductMenuButton";
import type { ProductMenuState } from "@/components/marketing/product-menu/useProductMenu";
import { MARKETING_HEADER_NAV } from "@/content/marketing/nav";
import { cn } from "@/lib/utils";

/** The navbar's page links, starting with the Product menu. */
export function HeaderLinks({ menu, className }: { menu: ProductMenuState; className?: string }) {
  return (
    <nav aria-label="Main" className={cn("items-center gap-0.5", className)}>
      <ProductMenuButton menu={menu} />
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
  );
}
