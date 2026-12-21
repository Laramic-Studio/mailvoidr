import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { TRAY } from "@/components/avara/styles";
import type { DocsNavItem } from "@/content/docs/nav";
import { cn } from "@/lib/utils";

function PagerCard({ item, dir }: { item: DocsNavItem; dir: "prev" | "next" }) {
  const next = dir === "next";
  const Arrow = next ? ArrowRight : ArrowLeft;
  return (
    <Link
      to={`/docs/${item.slug}`}
      className={cn(TRAY, "group flex min-w-0 flex-1 flex-col rounded-[1.5rem] px-5 py-4 transition-colors hover:bg-foreground/[0.02]", next && "items-end text-right")}
    >
      <span className="text-[12.5px] text-muted-foreground">{next ? "Next" : "Previous"}</span>
      <span className={cn("mt-1 flex max-w-full items-center gap-2 text-[14.5px]", next && "flex-row-reverse")}>
        <Arrow className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:text-foreground" />
        <span className="truncate">{item.title}</span>
      </span>
    </Link>
  );
}

/** Previous and next guide, at the foot of a page. */
export function DocsPager({ prev, next }: { prev: DocsNavItem | null; next: DocsNavItem | null }) {
  if (!prev && !next) return null;
  return (
    <div className="mt-16 flex flex-col gap-3 sm:flex-row">
      {prev ? <PagerCard item={prev} dir="prev" /> : <span className="hidden flex-1 sm:block" />}
      {next ? <PagerCard item={next} dir="next" /> : <span className="hidden flex-1 sm:block" />}
    </div>
  );
}
