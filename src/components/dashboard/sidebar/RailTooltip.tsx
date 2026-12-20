import type { ReactElement } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/** Names an icon while the sidebar is closed. */
export function RailTooltip({ text, off, children }: { text: string; off?: boolean; children: ReactElement }) {
  return (
    // Closed for good while `off`, rather than removed, so the child is not rebuilt when the sidebar opens.
    <Tooltip delayDuration={0} open={off ? false : undefined}>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={10} className="rounded-full bg-foreground px-3.5 py-1.5 text-[12.5px] font-medium text-background">
        {text}
      </TooltipContent>
    </Tooltip>
  );
}
