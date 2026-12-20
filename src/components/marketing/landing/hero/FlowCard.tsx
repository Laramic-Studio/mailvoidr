import { forwardRef, type ReactNode, type Ref } from "react";
import { cn } from "@/lib/utils";

/** Corner radius of a card in px. The moving light follows the same curve. */
export const CARD_RADIUS = 22;

/** A dashboard card. Its edge lights up as the pulse passes along it (`data-lit`). */
export const FlowCard = forwardRef<HTMLDivElement, { children: ReactNode; className?: string; active?: boolean }>(function FlowCard(
  { children, className, active },
  ref,
) {
  return (
    <div
      ref={ref}
      data-active={active || undefined}
      style={{ borderRadius: CARD_RADIUS }}
      className={cn(
        "relative flow-root bg-card text-left shadow-[0_18px_40px_-24px_rgb(0_0_0/0.18)] ring-1 ring-black/[0.05] transition-shadow duration-700 dark:ring-border",
        "data-[lit=true]:shadow-[0_0_34px_-12px_hsl(var(--primary)/0.5)] data-[lit=true]:duration-200 data-[active=true]:ring-primary/40",
        className,
      )}
    >
      {children}
    </div>
  );
});

export function FlowCardHead({ title, chip }: { title: string; chip: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 px-4 pb-1 pt-4 lg:px-5">
      <span className="truncate text-[13px] font-medium tracking-tight lg:text-[14px]">{title}</span>
      {chip}
    </div>
  );
}

export function FlowChip({ children, muted, flashRef }: { children: ReactNode; muted?: boolean; flashRef?: Ref<HTMLSpanElement> }) {
  return (
    <span
      ref={flashRef}
      className={cn(
        "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors duration-500 data-[flash=true]:bg-primary/30 data-[flash=true]:duration-100",
        muted ? "bg-foreground/[0.06] text-muted-foreground" : "bg-primary/10 text-emerald-700 dark:text-primary",
      )}
    >
      {children}
    </span>
  );
}

/** Lights the part of a card that the assistant is talking about. */
export const focusClass = (on: boolean) => cn("rounded-xl transition-colors duration-500", on && "bg-primary/10");
