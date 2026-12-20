import { cn } from "@/lib/utils";
import type { Key } from "./keys";

const CAP = {
  light: "border-[#cfcfcf] bg-[#e6e6e6] shadow-[inset_0_-3px_0_rgba(0,0,0,0.22)] hover:-translate-y-px hover:bg-[#f0f0f0] active:translate-y-[2px]",
  dark: "border-[#3a3a3a] bg-[#2e2e2e] shadow-[inset_0_-3px_0_rgba(0,0,0,0.45)] hover:-translate-y-px hover:bg-[#353535] active:translate-y-[2px]",
};
const PRESSED = "translate-y-[2px] border-primary/60 shadow-[inset_0_-1px_0_rgba(0,0,0,0.4),0_0_20px_-4px_hsl(var(--primary)/0.55)]";

/** One key on the board: a programming language or framework. */
export function KeyCap({ item, active, onPress, className }: { item: Key; active: boolean; onPress: (id: string) => void; className: string }) {
  return (
    <button
      type="button"
      aria-label={item.label}
      aria-pressed={active}
      title={item.label}
      onClick={() => onPress(item.id)}
      className={cn(
        "grid min-w-0 flex-1 place-items-center border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
        className,
        active ? cn(PRESSED, item.light ? "bg-[#dcefe4]" : "bg-[#1f2a24]") : item.light ? CAP.light : CAP.dark,
      )}
    >
      <item.Logo aria-hidden className="h-[55%] w-[55%]" />
    </button>
  );
}
