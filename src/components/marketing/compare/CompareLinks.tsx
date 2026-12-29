import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { TRAY } from "@/components/avara/styles";
import { comparisonPath, type Comparison } from "@/content/marketing/compare";
import { cn } from "@/lib/utils";

/** Links to comparison pages, one row each. */
export function CompareLinks({ items, title }: { items: Comparison[]; title?: string }) {
  return (
    <section data-testid="compare-links" className="px-5 py-12 md:px-10 md:py-16">
      <div className="mx-auto max-w-[980px]">
        {title && <h2 className="mb-5 px-2 text-[17px] font-medium tracking-tight">{title}</h2>}
        <ul className={cn(TRAY, "divide-y divide-foreground/[0.06] p-2")}>
          {items.map((item) => (
            <li key={item.slug}>
              <Link to={comparisonPath(item.slug)} className="group flex items-center justify-between gap-5 rounded-[1.25rem] px-4 py-5 outline-none focus-visible:ring-2 focus-visible:ring-ring/40 sm:px-5">
                <span>
                  <span className="block text-[16px] font-medium tracking-[-0.01em]">Mailvoidr vs {item.name}</span>
                  <span className="mt-1 block text-[14.5px] text-muted-foreground">{item.summary}</span>
                </span>
                <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
