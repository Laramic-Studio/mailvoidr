import type { LucideIcon } from "lucide-react";
import { SOFT } from "./styles";
import { cn } from "@/lib/utils";

export interface BarItem {
  key: string;
  label: string;
  icon: LucideIcon;
  percent: number;
  /** Tailwind background class for the bar. Keep it faint: the label sits on top. */
  color?: string;
}

/** Rows with the label written over a bar, as long as its share of 100%. */
export function BarList({ items }: { items: BarItem[] }) {
  return (
    <ul className="space-y-2">
      {items.map(({ key, label, icon: Icon, percent, color = "bg-primary/[0.14]" }) => (
        <li key={key} className="relative flex h-11 items-center gap-[1.375rem] px-3.5 text-[13.5px]">
          {percent > 0 && (
            <span
              aria-hidden
              // The shortest bar still holds its icon, so a small share stays visible.
              className={cn("grow-x absolute inset-y-0 left-0 min-w-[2.75rem] rounded-[0.9rem] transition-[width] duration-500", SOFT, color)}
              style={{ width: `${Math.min(percent, 100)}%` }}
            />
          )}
          <Icon aria-hidden className="relative h-4 w-4 shrink-0 text-muted-foreground" />
          <span className="relative truncate">{label}</span>
          <span className="relative ml-auto font-medium tabular-nums">{percent}%</span>
        </li>
      ))}
    </ul>
  );
}
