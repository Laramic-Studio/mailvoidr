import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { MenuFooter } from "@/components/marketing/product-menu/MenuFooter";
import { ProductPreview } from "@/components/marketing/product-menu/ProductPreview";
import { PRODUCT_MENU, type ProductMenuIcon } from "@/content/marketing/nav";
import { cn } from "@/lib/utils";

/** "Product ▾" in the header: a wide panel that opens on hover for mice, on click or Enter for everyone. */
export function ProductMenu() {
  const [open, setOpen] = useState(false);
  const [top, setTop] = useState(72);
  const [preview, setPreview] = useState<ProductMenuIcon>("test");
  const root = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const { pathname, hash } = useLocation();
  const panelId = useId();

  useEffect(() => setOpen(false), [pathname, hash]);

  // Sit the panel just under the header.
  useLayoutEffect(() => {
    if (!open || !root.current) return;
    const header = root.current.closest("header");
    const bottom = (header ?? root.current).getBoundingClientRect().bottom;
    setTop(Math.round(bottom) + 8);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        root.current?.querySelector<HTMLButtonElement>("button")?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const hoverOpen = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hoverClose = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    closeTimer.current = window.setTimeout(() => setOpen(false), 160);
  };
  const close = () => setOpen(false);

  return (
    <div ref={root} className="relative" onPointerEnter={hoverOpen} onPointerLeave={hoverClose}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="menu"
        data-testid="nav-product"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-[15px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
          open ? "text-foreground" : "text-muted-foreground hover:text-foreground",
        )}
      >
        Product
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform duration-300", open && "rotate-180")} />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            id={panelId}
            role="menu"
            initial={{ opacity: 0, y: -6, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -4, x: "-50%" }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            style={{ top }}
            className="fixed left-1/2 z-50 w-[min(94vw,1080px)] rounded-xl border border-[#2b2b2b] bg-[#141414] p-7 text-white shadow-[0_30px_80px_-24px_rgba(0,0,0,0.85)] lg:p-9"
          >
            {/* invisible bridge so the pointer can travel from the button to the panel */}
            <span aria-hidden className="absolute -top-8 left-0 right-0 h-8" />

            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-10">
              <div className="flex flex-col">
                <h2 className="font-sora text-[26px] font-medium tracking-[-0.03em]">Product</h2>
                <p className="mt-2 max-w-[40ch] text-[14px] leading-relaxed text-white/55">
                  One API to send, test and track every email your app sends.
                </p>
                <ul className="mt-5 grid gap-0.5 sm:grid-cols-2">
                  {PRODUCT_MENU.map((item) => {
                    const on = item.icon === preview;
                    const inner = (
                      <>
                        <span className="flex items-center gap-2 text-[14.5px] text-white/90">
                          {item.title}
                          {item.soon ? (
                            <span className="font-code text-[9.5px] uppercase tracking-[0.08em] text-amber-200/80">Soon</span>
                          ) : null}
                        </span>
                        <span className="mt-0.5 block text-[12.5px] leading-snug text-white/45">{item.desc}</span>
                      </>
                    );
                    const cls = cn(
                      "block rounded-lg px-3 py-2.5 outline-none transition-colors",
                      on ? "bg-white/[0.06]" : "hover:bg-white/[0.04]",
                    );
                    return (
                      <li key={item.title} onPointerEnter={() => setPreview(item.icon)} onFocus={() => setPreview(item.icon)}>
                        {item.to ? (
                          <Link to={item.to} role="menuitem" onClick={close} className={cls}>
                            {inner}
                          </Link>
                        ) : (
                          <span tabIndex={0} className={cls}>
                            {inner}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>

              <ProductPreview item={preview} />
            </div>

            <MenuFooter onNavigate={close} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
