import { useEffect, useId, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Activity, Bot, ChevronDown, FlaskConical, Send, ShieldCheck, Users, type LucideIcon } from "lucide-react";
import { PRODUCT_MENU, type ProductMenuIcon } from "@/content/marketing/nav";
import { cn } from "@/lib/utils";

const ICONS: Record<ProductMenuIcon, LucideIcon> = {
  send: Send,
  test: FlaskConical,
  verify: ShieldCheck,
  observe: Activity,
  team: Users,
  agent: Bot,
};

function Item({ item, onPick }: { item: (typeof PRODUCT_MENU)[number]; onPick: () => void }) {
  const Icon = ICONS[item.icon];
  const inner = (
    <>
      <span
        className={cn(
          "grid h-8 w-8 shrink-0 place-items-center rounded-md border border-border bg-muted/60 transition-colors",
          item.soon ? "text-muted-foreground" : "text-foreground/80 group-hover:border-primary/40 group-hover:text-primary",
        )}
      >
        <Icon className="h-[15px] w-[15px]" />
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-2 text-[13.5px] font-medium text-foreground">
          {item.title}
          {item.soon ? (
            <span className="rounded-full border border-amber-300/40 px-1.5 py-px font-code text-[9px] uppercase tracking-[0.08em] text-amber-200/90">
              Coming soon
            </span>
          ) : null}
        </span>
        <span className="mt-0.5 block text-[12.5px] leading-snug text-muted-foreground">{item.desc}</span>
      </span>
    </>
  );

  if (!item.to) {
    return <div className="flex items-start gap-3 rounded-lg p-2.5 opacity-80">{inner}</div>;
  }
  return (
    <Link
      to={item.to}
      role="menuitem"
      onClick={onPick}
      className="group flex items-start gap-3 rounded-lg p-2.5 outline-none transition-colors hover:bg-accent focus-visible:bg-accent"
    >
      {inner}
    </Link>
  );
}

/** "Product ▾" in the header: opens on hover for mice, on click or Enter for everyone. */
export function ProductMenu() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const { pathname, hash } = useLocation();
  const panelId = useId();

  useEffect(() => setOpen(false), [pathname, hash]);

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
    closeTimer.current = window.setTimeout(() => setOpen(false), 140);
  };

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
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-full z-50 mt-3 w-[min(92vw,520px)] origin-top-right rounded-xl border border-border bg-popover/95 p-2 text-popover-foreground shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7)] backdrop-blur-xl"
          >
            {/* invisible bridge so the pointer can travel from button to panel */}
            <span aria-hidden className="absolute -top-3 left-0 right-0 h-3" />
            <div className="grid gap-0.5 sm:grid-cols-2">
              {PRODUCT_MENU.map((item) => (
                <Item key={item.title} item={item} onPick={() => setOpen(false)} />
              ))}
            </div>
            <Link
              to="/features"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="mt-1 flex items-center justify-between rounded-lg border-t border-border px-2.5 pb-1.5 pt-3 text-[12.5px] text-muted-foreground transition-colors hover:text-foreground"
            >
              Every feature, in one place
              <span aria-hidden>→</span>
            </Link>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
