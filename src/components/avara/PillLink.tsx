import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { pillClass } from "./pillClass";

/** A PillButton that goes to another page. `small` suits a card header. */
export function PillLink({
  to,
  icon: Icon,
  small,
  tone,
  testId,
  children,
}: {
  to: string;
  icon?: LucideIcon;
  small?: boolean;
  tone?: "primary";
  testId?: string;
  children: ReactNode;
}) {
  return (
    <Link to={to} data-testid={testId} className={cn(pillClass(tone), small ? "h-8 px-3.5 text-[12.5px]" : "px-4")}>
      {Icon && <Icon className="h-3.5 w-3.5" />}
      {children}
    </Link>
  );
}
