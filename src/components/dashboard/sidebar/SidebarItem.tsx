import { useRef, type ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { FOCUS } from "@/components/avara/styles";
import type { AnimatedIconHandle } from "@/components/icons/types";
import { cn } from "@/lib/utils";
import { RailTooltip } from "./RailTooltip";
import type { NavEntry } from "./useNavGroups";

const ITEM = cn(
  "group relative z-10 mx-2.5 flex h-9 scroll-my-12 items-center gap-3 overflow-hidden rounded-full px-3 text-[13.5px] transition-colors duration-300",
  "text-muted-foreground hover:text-foreground aria-[current=page]:font-medium aria-[current=page]:text-foreground",
  FOCUS,
);

/** One page in the sidebar. The icon stays put while the sidebar opens and closes; only the name fades. */
export function SidebarItem({ item, expanded, onNavigate }: { item: NavEntry; expanded: boolean; onNavigate?: () => void }) {
  const { to, icon: Icon, label, end, lockedPlan } = item;
  const iconRef = useRef<AnimatedIconHandle>(null);

  const props = {
    to,
    onClick: onNavigate,
    onMouseEnter: () => iconRef.current?.startAnimation(),
    onMouseLeave: () => iconRef.current?.stopAnimation(),
    "data-pill": "",
    "data-testid": `side-nav-${label.toLowerCase().replace(/\s+/g, "-")}`,
    "aria-label": expanded ? undefined : label,
    className: ITEM,
  };

  const content: ReactNode = (
    <>
      <Icon ref={iconRef} size={16} className="shrink-0 transition-colors duration-300 group-aria-[current=page]:text-primary" />
      <span className={cn("min-w-0 flex-1 truncate transition-opacity duration-200", !expanded && "opacity-0")}>{label}</span>
      {lockedPlan && expanded && <span className="shrink-0 rounded-full bg-foreground/[0.06] px-2 py-0.5 text-[11px]">{lockedPlan}</span>}
    </>
  );

  return (
    <li>
      <RailTooltip off={expanded} text={lockedPlan ? `${label} is on the ${lockedPlan} plan and up` : label}>
        {/* A locked page leads to Billing, so it must never look like the current page there. */}
        {lockedPlan ? (
          <Link {...props}>{content}</Link>
        ) : (
          <NavLink {...props} end={end}>
            {content}
          </NavLink>
        )}
      </RailTooltip>
    </li>
  );
}
