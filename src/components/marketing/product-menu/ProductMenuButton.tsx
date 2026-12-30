import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProductMenuState } from "./useProductMenu";

/** "Product ▾" in the navbar. */
export function ProductMenuButton({ menu }: { menu: ProductMenuState }) {
  return (
    <button
      type="button"
      data-testid="nav-product"
      {...menu.button}
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-[14.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
        menu.open ? "text-foreground" : "text-muted-foreground hover:text-foreground",
      )}
    >
      Product
      <ChevronDown className={cn("h-3.5 w-3.5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]", menu.open && "rotate-180")} />
    </button>
  );
}
