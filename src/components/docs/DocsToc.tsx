import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useActiveSection } from "./useActiveSection";

export type DocsTocEntry = { id: string; label?: string; title?: string };

/** "On this page": the sections of the open guide, with the one being read marked. */
export function DocsToc({ toc }: { toc: DocsTocEntry[] }) {
  const active = useActiveSection(toc.map((t) => t.id));

  return (
    <nav aria-label="On this page">
      <p className="mb-3 text-[12.5px] text-muted-foreground">On this page</p>
      <ul className="space-y-0.5 border-l border-foreground/[0.08] text-[13px]">
        {toc.map((t) => (
          <li key={t.id}>
            <Link
              to={`#${t.id}`}
              aria-current={active === t.id ? "location" : undefined}
              className={cn(
                "-ml-px block border-l py-1 pl-3.5 transition-colors duration-300",
                active === t.id ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {t.title ?? t.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
