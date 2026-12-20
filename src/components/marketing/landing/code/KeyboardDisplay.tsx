import { cn } from "@/lib/utils";
import type { Key } from "./keys";

/** The strip above the keys: the line of code, as it is typed. */
export function KeyboardDisplay({ item, typed }: { item: Key; typed: number }) {
  const done = typed >= item.line.length;
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 overflow-hidden rounded-[10px] border border-[#1d1d1d] bg-[#0b0b0b] px-3 py-2.5 font-code text-[11px] shadow-[inset_0_2px_6px_rgba(0,0,0,0.8)] sm:h-[42px] sm:flex-nowrap sm:gap-3 sm:px-4 sm:py-0 md:h-[52px] md:text-[12.5px]">
      <item.Logo aria-hidden className="h-4 w-4 shrink-0" />
      <span className="shrink-0 text-white/50">{item.label}</span>
      <span className="order-last min-h-[2.6em] min-w-0 basis-full break-all text-white/85 sm:order-none sm:min-h-0 sm:basis-auto sm:truncate sm:break-normal">
        {item.line.slice(0, typed)}
        {!done && <span className="ml-px inline-block h-[1em] w-[0.5em] translate-y-[2px] bg-primary/80" />}
      </span>
      <span className={cn("ml-auto shrink-0 text-primary transition-opacity duration-300", done ? "opacity-100" : "opacity-0")}>→ accepted</span>
    </div>
  );
}
