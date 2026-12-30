import { ArrowUpRight, BookOpen, Braces, LayoutGrid, Tag, type LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";

const SHORTCUTS: { to: string; icon: LucideIcon; title: string; desc: string }[] = [
  { to: "/features", icon: LayoutGrid, title: "Every feature", desc: "The full list" },
  { to: "/docs", icon: BookOpen, title: "Docs", desc: "Set up and send" },
  { to: "/docs/api-reference", icon: Braces, title: "API reference", desc: "Every request" },
  { to: "/pricing", icon: Tag, title: "Pricing", desc: "Free to start" },
];

/** Where else to go from the Product menu, one tile each. */
export function MenuShortcuts({ onNavigate }: { onNavigate: () => void }) {
  return (
    <ul className="mt-5 grid grid-cols-2 gap-2 lg:grid-cols-4">
      {SHORTCUTS.map(({ to, icon: Icon, title, desc }) => (
        <li key={to}>
          <Link
            to={to}
            onClick={onNavigate}
            className="group flex items-center gap-3 rounded-[1.25rem] bg-foreground/[0.04] p-3 outline-none transition-colors duration-300 hover:bg-foreground/[0.07] focus-visible:ring-2 focus-visible:ring-primary/50"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-background text-muted-foreground transition-colors duration-300 group-hover:text-primary">
              <Icon aria-hidden className="h-[17px] w-[17px]" strokeWidth={1.6} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-medium leading-tight">{title}</span>
              <span className="mt-0.5 block text-[12.5px] leading-tight text-muted-foreground">{desc}</span>
            </span>
            <ArrowUpRight aria-hidden className="mr-1 h-4 w-4 shrink-0 text-muted-foreground/60 transition-[transform,color] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
