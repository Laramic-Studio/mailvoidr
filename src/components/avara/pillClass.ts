import { cn } from "@/lib/utils";
import { FOCUS, SOFT, WELL, WELL_HOVER } from "./styles";

const PRIMARY = "border border-primary/60 bg-[hsl(151_75%_22%)] text-white hover:border-primary/80 hover:bg-[hsl(151_75%_26%)]";
const DANGER = "bg-rose-700 text-white hover:bg-rose-600";

/** The look shared by PillButton and PillLink. */
export function pillClass(tone?: "primary" | "danger") {
  return cn(
    "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-full text-[13.5px] font-medium transition-[background-color,transform] duration-300 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50",
    SOFT,
    FOCUS,
    tone === "primary" ? PRIMARY : tone === "danger" ? DANGER : [WELL, WELL_HOVER],
  );
}
