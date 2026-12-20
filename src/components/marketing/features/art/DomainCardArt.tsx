import { TRAY } from "@/components/avara/styles";
import { cn } from "@/lib/utils";
import { DomainArt } from "../../landing/platform/DomainArt";

/** A domain being set up: the homepage's three checks, on a card with the domain's name. */
export function DomainCardArt({ on }: { on: boolean }) {
  return (
    <div className={cn(TRAY, "p-5 sm:p-6")}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="truncate text-[15px] font-medium tracking-tight">yourshop.com</p>
        <span
          className={cn(
            "shrink-0 rounded-full px-2.5 py-0.5 text-[12px] transition-colors duration-500",
            on ? "bg-primary/15 text-primary" : "bg-foreground/[0.06] text-muted-foreground",
          )}
          style={{ transitionDelay: on ? "1500ms" : "0ms" }}
        >
          {on ? "Ready to send" : "Checking"}
        </span>
      </div>
      <p className="mb-5 mt-1 text-[12.5px] text-muted-foreground">Used by your newsletters and your app.</p>
      <DomainArt on={on} />
    </div>
  );
}
