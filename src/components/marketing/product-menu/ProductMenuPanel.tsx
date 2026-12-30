import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { PRODUCT_MENU, type ProductMenuIcon } from "@/content/marketing/nav";
import { cn } from "@/lib/utils";
import { MenuShortcuts } from "./MenuShortcuts";
import { ProductMenuItem } from "./ProductMenuItem";
import { ProductPreview } from "./ProductPreview";
import type { ProductMenuState } from "./useProductMenu";

const EASE = [0.22, 1, 0.36, 1] as const;

/** The Product menu's contents. It has no surface of its own: the navbar it sits in grows to fit it. */
export function ProductMenuPanel({ menu, className }: { menu: ProductMenuState; className?: string }) {
  const [preview, setPreview] = useState<ProductMenuIcon>("send");
  const still = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {menu.open && (
        <motion.div
          id={menu.panelId}
          data-testid="product-menu"
          initial={{ height: 0 }}
          animate={{ height: "auto" }}
          exit={{ height: 0 }}
          transition={{ duration: still ? 0 : 0.5, ease: EASE }}
          className="relative overflow-hidden"
        >
          <motion.div
            initial={{ opacity: 0, y: still ? 0 : -10 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.4, delay: still ? 0 : 0.1, ease: EASE } }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            className={cn("max-h-[calc(100svh-84px)] overflow-y-auto", className)}
          >
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
              <ul className="grid content-between gap-0.5 sm:grid-cols-2">
                {PRODUCT_MENU.map((item) => (
                  <ProductMenuItem key={item.title} item={item} active={item.icon === preview} onPreview={setPreview} onNavigate={menu.close} />
                ))}
              </ul>
              <ProductPreview item={preview} />
            </div>
            <MenuShortcuts onNavigate={menu.close} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
