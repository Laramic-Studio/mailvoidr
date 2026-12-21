import { FOCUS, WELL, WELL_HOVER } from "@/components/avara/styles";
import { cn } from "@/lib/utils";

/** A round icon button in the docs top bar. */
export const ROUND_ICON = cn("inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground", WELL, WELL_HOVER, FOCUS);

/** A section title inside a guide. */
export const SECTION_TITLE = "text-[1.45rem] font-normal leading-tight tracking-[-0.03em]";

/** Body text inside a guide. */
export const BODY = "text-[15px] leading-relaxed text-muted-foreground";
