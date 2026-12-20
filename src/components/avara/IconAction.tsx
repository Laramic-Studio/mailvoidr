import type { LucideIcon } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { PillButton } from "./PillButton";

/** A round icon button for a table row. It never triggers the row's own click. */
export function IconAction({
  icon,
  label,
  onClick,
  className,
  ...rest
}: { icon: LucideIcon; label: string; onClick: () => void; busy?: boolean } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick">) {
  return (
    <PillButton
      icon={icon}
      aria-label={label}
      title={label}
      {...rest}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      className={cn("h-8 w-8 bg-transparent text-muted-foreground hover:text-foreground dark:bg-transparent", className)}
    />
  );
}
