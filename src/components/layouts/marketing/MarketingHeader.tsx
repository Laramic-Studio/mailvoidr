import { Logo } from "@/components/Logo";
import { ProductMenuPanel } from "@/components/marketing/product-menu/ProductMenuPanel";
import { useProductMenu } from "@/components/marketing/product-menu/useProductMenu";
import { useHeaderScroll } from "@/hooks/useHeaderScroll";
import { cn } from "@/lib/utils";
import { HeaderActions } from "./HeaderActions";
import { HeaderLinks } from "./HeaderLinks";

/** The bar across the top. On immersive pages it floats, and tucks away while reading down. */
export function MarketingHeader({ immersive }: { immersive: boolean }) {
  const { scrolled, hidden } = useHeaderScroll(immersive);
  const menu = useProductMenu();
  const solid = menu.open || (!scrolled && !immersive);

  return (
    <header
      className={cn(
        "inset-x-0 top-0 border-b",
        immersive
          ? "fixed z-50 transition-[transform,background-color,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          : "sticky z-40 transition-colors duration-200",
        immersive && (hidden && !menu.open ? "-translate-y-full" : "translate-y-0"),
        immersive && !scrolled && !menu.open ? "border-transparent" : "border-border",
        solid ? "bg-background" : scrolled && "bg-background/75 backdrop-blur-xl",
      )}
    >
      <div {...menu.navbar} className={immersive ? "mx-auto w-full max-w-[1400px] px-5 md:px-10" : "page-canvas"}>
        <div className={cn("flex items-center justify-between", immersive ? "h-[71px]" : "page-inset h-[84px]")}>
          <Logo className="text-lg" />
          <div className="flex items-center gap-2">
            <HeaderLinks menu={menu} className="mr-2 hidden md:flex lg:mr-4" />
            <HeaderActions menuClassName="md:hidden" />
          </div>
        </div>
        <ProductMenuPanel menu={menu} className="mx-auto max-w-[1180px] pb-6 pt-2" />
      </div>
    </header>
  );
}
