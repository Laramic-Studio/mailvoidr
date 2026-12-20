import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useHoverPill } from "./motion";
import { FOCUS, RAISED, SOFT, WELL } from "./styles";

export interface PillTab {
  value: string;
  label: string;
  icon?: ReactNode;
  ariaLabel?: string;
}

/** A row of options with one raised pill that slides to the chosen one. Adapted from Avara UI (MIT). */
export function PillTabs({
  items,
  value,
  onChange,
  label,
  disabled,
  testId,
  fullWidth = false,
}: {
  items: readonly PillTab[];
  value: string;
  onChange: (value: string) => void;
  label: string;
  disabled?: boolean;
  testId?: string;
  fullWidth?: boolean;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const { containerProps, pillRef } = useHoverPill<HTMLDivElement>();
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);
  const signature = items.map((item) => item.value).join("|");

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const el = track.querySelector<HTMLElement>('[aria-pressed="true"]');
      setPill((prev) => {
        if (!el) return null;
        return prev?.left === el.offsetLeft && prev.width === el.offsetWidth ? prev : { left: el.offsetLeft, width: el.offsetWidth };
      });
    };
    measure();
    // Brings the chosen tab into view when the row is wider than the screen.
    const chosen = track.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (chosen) track.scrollLeft = chosen.offsetLeft - (track.clientWidth - chosen.offsetWidth) / 2;
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, [value, signature]);

  return (
    <div
      {...containerProps}
      ref={trackRef}
      role="group"
      aria-label={label}
      data-testid={testId}
      className={cn(
        "relative flex max-w-full shrink-0 overflow-x-auto rounded-full p-1 text-[13px] font-medium [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        fullWidth ? "w-full" : "w-fit",
        WELL,
      )}
    >
      <span ref={pillRef} aria-hidden className="pointer-events-none absolute left-0 top-0 rounded-full bg-foreground/[0.06] opacity-0" />
      {pill && (
        <span
          aria-hidden
          className={cn("pointer-events-none absolute inset-y-1 rounded-full transition-[left,width] duration-500 motion-reduce:transition-none", SOFT, RAISED)}
          style={pill}
        />
      )}
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          data-pill
          data-value={item.value}
          data-testid={testId && `${testId}-${item.value}`}
          aria-pressed={item.value === value}
          aria-label={item.ariaLabel}
          disabled={disabled}
          onClick={() => onChange(item.value)}
          className={cn(
            "relative z-10 flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full px-3.5 py-1.5 tabular-nums transition-colors duration-300",
            fullWidth && "flex-1",
            FOCUS,
            item.value === value ? "text-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {item.icon}
          {item.label}
        </button>
      ))}
    </div>
  );
}
