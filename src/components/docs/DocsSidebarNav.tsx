import { useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { FOCUS, WELL } from "@/components/avara/styles";
import { DOCS_NAV, DOCS_NAV_FLAT } from "@/content/docs/nav";
import { cn } from "@/lib/utils";

/** The list of guides, grouped. The current guide sits on a soft pill, and sub-guides show while their group is open. */
export function DocsSidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const slug = useLocation().pathname.split("/")[2];
  const openGroup = DOCS_NAV_FLAT.find((item) => item.slug === slug)?.parent ?? slug;
  const navRef = useRef<HTMLElement>(null);

  // Keep the current guide in view when it sits below the fold of the sidebar's own scroll area.
  useEffect(() => {
    const box = navRef.current?.parentElement;
    const current = navRef.current?.querySelector('[aria-current="page"]');
    if (!box || !current) return;
    const offset = current.getBoundingClientRect().top - box.getBoundingClientRect().top;
    if (offset < 0 || offset > box.clientHeight - 80) box.scrollTop += offset - box.clientHeight / 2;
  }, [slug]);

  return (
    <nav ref={navRef} aria-label="Guides" className="space-y-6">
      {DOCS_NAV.map((group) => (
        <div key={group.section}>
          <p className="mb-1.5 px-3 text-[12.5px] text-muted-foreground">{group.section}</p>
          <ul className="space-y-0.5">
            {group.items.filter((item) => !item.parent || item.parent === openGroup).map((item) => (
              <li key={item.slug} className={cn(item.parent && "ml-3")}>
                <NavLink
                  to={`/docs/${item.slug}`}
                  onClick={onNavigate}
                  data-testid={`docs-nav-${item.slug}`}
                  className={({ isActive }) =>
                    cn(
                      "flex h-8 items-center rounded-full px-3 text-[13.5px] transition-colors duration-300",
                      FOCUS,
                      isActive ? cn(WELL, "font-medium text-foreground") : "text-muted-foreground hover:text-foreground",
                    )
                  }
                >
                  {item.title}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
