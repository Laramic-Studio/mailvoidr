import { forwardRef } from "react";
import { cn } from "@/lib/utils";

const BAR = "absolute left-1/2 h-[1.75px] w-[19px] -translate-x-1/2 rounded-full bg-current transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]";

/** Three bars that turn into a cross while the menu is open. */
export const MenuToggle = forwardRef<HTMLButtonElement, { open: boolean; controls: string; onClick: () => void }>(function MenuToggle({ open, controls, onClick }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      data-testid="nav-mobile-menu"
      aria-label={open ? "Close menu" : "Open menu"}
      aria-expanded={open}
      aria-controls={controls}
      onClick={onClick}
      className="relative h-11 w-11 shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
    >
      <span className={cn(BAR, "top-[15px]", open && "translate-y-[6px] rotate-45")} />
      <span className={cn(BAR, "top-[21px]", open && "opacity-0")} />
      <span className={cn(BAR, "top-[27px]", open && "-translate-y-[6px] -rotate-45")} />
    </button>
  );
});
