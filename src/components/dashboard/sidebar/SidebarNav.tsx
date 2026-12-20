import { useLocation } from "react-router-dom";
import { useHoverPill } from "@/components/avara/motion";
import { RAISED, SOFT } from "@/components/avara/styles";
import { cn } from "@/lib/utils";
import { SidebarItem } from "./SidebarItem";
import { useActivePill } from "./useActivePill";
import { useNavGroups } from "./useNavGroups";

/** The list of pages, with a raised pill on the current one and a soft one under the pointer. */
export function SidebarNav({ expanded, onNavigate }: { expanded: boolean; onNavigate?: () => void }) {
  const { pathname } = useLocation();
  const groups = useNavGroups();
  const { containerProps, pillRef } = useHoverPill<HTMLElement>();
  const labels = groups.flatMap((group) => group.items.map((item) => item.label)).join("|");
  const { navRef, top, onScroll } = useActivePill(`${pathname} ${labels}`);

  return (
    <nav ref={navRef} aria-label="Dashboard" onScroll={onScroll} {...containerProps} className="scrollbar-none relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden pb-6 pt-1 [mask-image:linear-gradient(to_bottom,black_calc(100%-24px),transparent)]">
      <span ref={pillRef} aria-hidden className="pointer-events-none absolute left-0 top-0 rounded-full bg-foreground/[0.05] opacity-0" />
      {top !== null && (
        <span
          aria-hidden
          className={cn("pointer-events-none absolute inset-x-2.5 top-0 h-9 rounded-full transition-transform duration-500 motion-reduce:transition-none", SOFT, RAISED)}
          style={{ transform: `translateY(${top}px)` }}
        />
      )}
      {groups.map((group) => (
        <div key={group.label ?? "top"}>
          {group.label && (
            // The same height open or closed, so the icons below never move.
            <div className="relative flex h-9 items-end px-[22px] pb-1.5">
              <p className={cn("whitespace-nowrap text-[12px] text-muted-foreground/80 transition-opacity duration-200", !expanded && "opacity-0")}>{group.label}</p>
              <span aria-hidden className={cn("absolute inset-x-0 top-1/2 mx-auto h-px w-5 bg-foreground/10 transition-opacity duration-200", expanded && "opacity-0")} />
            </div>
          )}
          <ul className="space-y-px">
            {group.items.map((item) => (
              <SidebarItem key={item.label} item={item} expanded={expanded} onNavigate={onNavigate} />
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
