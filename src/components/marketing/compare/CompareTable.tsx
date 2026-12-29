import { Check } from "lucide-react";
import { TRAY } from "@/components/avara/styles";
import { COMPARE_CHECKED_ON, type Comparison } from "@/content/marketing/compare";
import { cn } from "@/lib/utils";

const LINE = "border-t border-foreground/[0.06]";
const CELL = "px-3 py-4 align-top sm:px-5";

/** Mailvoidr and one other company, row by row, with where the facts came from. */
export function CompareTable({ comparison }: { comparison: Comparison }) {
  return (
    <section data-testid="compare-table" className="px-5 py-8 md:px-10 md:py-12">
      <div className="mx-auto max-w-[980px]">
        <div className={cn(TRAY, "overflow-hidden p-2 sm:p-3")}>
          <table className="w-full table-fixed border-separate border-spacing-0 text-left text-[13px] leading-snug sm:text-[14.5px]">
            <caption className="sr-only">Mailvoidr and {comparison.name} side by side</caption>
            <thead>
              <tr>
                <td className="w-[28%]" />
                <th scope="col" className="rounded-t-[1.25rem] bg-primary/[0.06] px-3 py-4 font-medium sm:px-5">Mailvoidr</th>
                <th scope="col" className="px-3 py-4 font-medium sm:px-5">{comparison.name}</th>
              </tr>
            </thead>
            <tbody>
              {comparison.rows.map((row, i) => (
                <tr key={row.label}>
                  <th scope="row" className={cn(CELL, LINE, "font-normal text-muted-foreground")}>{row.label}</th>
                  <td className={cn(CELL, LINE, "bg-primary/[0.06]", i === comparison.rows.length - 1 && "rounded-b-[1.25rem]")}>
                    {row.ours === true ? <Check role="img" aria-label="Yes" className="h-4 w-4 text-primary" /> : row.ours}
                  </td>
                  <td className={cn(CELL, LINE)}>{row.theirs}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 px-2 text-pretty text-[13px] leading-relaxed text-muted-foreground">
          These are the main differences, not every feature. Prices checked on {COMPARE_CHECKED_ON}:{" "}
          {comparison.sources.map((source, i) => (
            <span key={source.href}>
              {i > 0 && ", "}
              <a href={source.href} target="_blank" rel="noopener noreferrer nofollow" className="text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground">
                {source.label}
              </a>
            </span>
          ))}
          . {comparison.name} is a trademark of its owner and is not connected to Mailvoidr.
        </p>
      </div>
    </section>
  );
}
