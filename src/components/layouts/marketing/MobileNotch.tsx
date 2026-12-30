import { useCallback, useId, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import { NotchShape } from "@/components/marketing/framed/NotchShape";
import { useDismiss } from "@/hooks/useDismiss";
import { cn } from "@/lib/utils";
import { MenuToggle } from "./MenuToggle";
import { MobileMenuPanel } from "./MobileMenuPanel";

/**
 * The phone navbar: a notch hanging from the top of the screen. Its menu opens inside it,
 * so the notch itself grows down.
 */
export function MobileNotch({ hidden, lifted, outlined, className }: {
  /** Tucked away while reading down. An open menu stays. */
  hidden: boolean;
  /** Hangs from the very top of the window, not from the gap around a framed hero. */
  lifted: boolean;
  /** Over a page of its own colour, so it needs an edge. */
  outlined: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const ref = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  useDismiss(open, close, ref, button);

  return (
    <div
      ref={ref}
      data-testid="mobile-notch"
      className={cn(
        "pointer-events-auto relative mx-auto w-[calc(100%-88px)] max-w-[560px] pt-2 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        lifted && "-translate-y-2",
        hidden && !open && "-translate-y-[130%]",
        className,
      )}
    >
      <NotchShape outlined={outlined} />
      <div className="relative flex h-[60px] items-center justify-between pl-5 pr-2.5">
        <Logo />
        <MenuToggle ref={button} open={open} controls={panelId} onClick={() => setOpen((now) => !now)} />
      </div>
      <MobileMenuPanel id={panelId} open={open} onNavigate={close} />
    </div>
  );
}
