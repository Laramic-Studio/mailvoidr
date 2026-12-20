import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const CORNER = {
  "top-right": "-right-7 -top-7",
  "bottom-left": "-bottom-16 -left-10",
  "bottom-right": "-bottom-8 -right-7",
};

/** A card's icon, drawn large and faint in a corner, partly off the edge. The card needs `relative overflow-hidden`. */
export function CardUnderlay({ icon: Icon, corner = "top-right", className }: { icon: LucideIcon; corner?: keyof typeof CORNER; className?: string }) {
  return (
    <Icon
      aria-hidden
      strokeWidth={1.1}
      className={cn("pointer-events-none absolute h-36 w-36 text-foreground/[0.045]", CORNER[corner], className)}
    />
  );
}
