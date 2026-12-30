import { useEffect, useState } from "react";
import { HeaderActions } from "@/components/layouts/marketing/HeaderActions";
import { HeaderLinks } from "@/components/layouts/marketing/HeaderLinks";
import { MobileNotch } from "@/components/layouts/marketing/MobileNotch";
import { Logo } from "@/components/Logo";
import { ProductMenuPanel } from "@/components/marketing/product-menu/ProductMenuPanel";
import { useProductMenu } from "@/components/marketing/product-menu/useProductMenu";
import { useHeaderScroll } from "@/hooks/useHeaderScroll";
import { cn } from "@/lib/utils";
import { NotchShape } from "./NotchShape";

/** Whether the framed hero has scrolled away and the notch now hangs over the page itself. */
function usePastHero() {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const hero = document.querySelector("[data-hero-frame]");
    if (!hero) return;
    const seen = new IntersectionObserver(([entry]) => setPast(!entry.isIntersecting), { rootMargin: "-84px 0px 0px 0px" });
    seen.observe(hero);
    return () => seen.disconnect();
  }, []);
  return past;
}

/**
 * The homepage navbar: a notch cut out of the framed hero. It slides up by the frame's gap once you scroll, so
 * the notch then hangs from the top of the window.
 */
export function NotchHeader() {
  const { scrolled, hidden } = useHeaderScroll(true);
  const pastHero = usePastHero();
  const menu = useProductMenu();

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
      <MobileNotch hidden={hidden} lifted={scrolled} outlined={pastHero} className="min-[1180px]:hidden" />
      <div
        {...menu.navbar}
        className={cn(
          "pointer-events-auto relative mx-auto hidden w-[1040px] pt-3 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] min-[1180px]:block",
          scrolled && "-translate-y-3",
          hidden && !menu.open && "-translate-y-[120%]",
        )}
      >
        <NotchShape outlined={pastHero} />
        <div className="relative grid h-[72px] grid-cols-[1fr_auto_1fr] items-center px-4">
          <HeaderLinks menu={menu} className="flex" />
          <Logo small />
          <div className="flex items-center justify-end gap-2">
            <HeaderActions />
          </div>
        </div>
        <ProductMenuPanel menu={menu} className="px-4 pb-4 pt-2" />
      </div>
    </header>
  );
}
