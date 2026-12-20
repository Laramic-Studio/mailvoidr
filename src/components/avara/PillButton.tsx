import { Loader2, type LucideIcon } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { pillClass } from "./pillClass";

interface PillButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: LucideIcon;
  /** Swaps the icon for a spinner. */
  busy?: boolean;
  /** The main action on the page. */
  primary?: boolean;
  /** Deletes something. */
  danger?: boolean;
}

/** A soft round button. Without children it is a circle, so give it an `aria-label`. Adapted from Avara UI (MIT). */
export function PillButton({ icon: Icon, busy, primary, danger, className, children, type = "button", ...rest }: PillButtonProps) {
  return (
    <button
      type={type}
      {...rest}
      className={cn(pillClass(danger ? "danger" : primary ? "primary" : undefined), children ? "px-4" : "w-9", className)}
    >
      {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : Icon ? <Icon className="h-3.5 w-3.5" /> : null}
      {children}
    </button>
  );
}
