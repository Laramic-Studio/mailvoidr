import { NavLink } from "react-router-dom";
import { FOCUS, WELL } from "@/components/avara/styles";
import { DOCS_NAV } from "@/content/docs/nav";
import { cn } from "@/lib/utils";

/** The list of guides, grouped. The current guide sits on a soft pill. */
export function DocsSidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Guides" className="space-y-6">
      {DOCS_NAV.map((group) => (
        <div key={group.section}>
          <p className="mb-1.5 px-3 text-[12.5px] text-muted-foreground">{group.section}</p>
          <ul className="space-y-0.5">
            {group.items.map((item) => (
              <li key={item.slug}>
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
