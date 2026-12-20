import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A small label for a technical value, such as a scope or a record name. */
export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full bg-foreground/[0.06] px-2 py-0.5 font-code text-[11px]", className)}>{children}</span>;
}
