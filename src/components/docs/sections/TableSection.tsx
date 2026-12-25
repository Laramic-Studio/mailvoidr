import { Link } from "react-router-dom";
import { TRAY, WELL } from "@/components/avara/styles";
import type { DocsSection } from "@/content/docs/types";
import { cn } from "@/lib/utils";
import { InlineText } from "./InlineText";
import { SectionShell } from "./SectionShell";

/** First columns that hold plain labels rather than code. */
const LABEL_COLUMNS = new Set(["Language", "Setting", "Error", "Key type", "Route group"]);

function FirstCell({ text, href }: { text: string; href?: string }) {
  if (!href) return <InlineText text={text} />;
  return (
    <Link to={href} className="font-medium text-primary hover:underline">
      <InlineText text={text} />
    </Link>
  );
}

export function TableSection({ section }: { section: Extract<DocsSection, { kind: "table" }> }) {
  const { columns, rows, rowLinks } = section;
  const firstCell = LABEL_COLUMNS.has(columns[0]) ? "text-foreground" : "font-code text-[12.5px] text-foreground";

  return (
    <SectionShell id={section.id} title={section.title} body={section.body}>
      {/* Phones: one stacked block per row instead of squeezed columns */}
      <ul className={cn(TRAY, "mt-5 divide-y divide-foreground/[0.06] rounded-[1.5rem] text-[13.5px] sm:hidden")}>
        {rows.map((row, rowIndex) => (
          <li key={row.join("|")} className="space-y-1.5 px-5 py-3.5">
            <div className={cn(firstCell, "[overflow-wrap:anywhere]")}>
              <FirstCell text={row[0]} href={rowLinks?.[rowIndex]} />
            </div>
            {row.slice(1).map((cell, index) => (
              <div key={columns[index + 1]} className="flex gap-3 text-muted-foreground">
                <span className="w-20 shrink-0">{columns[index + 1]}</span>
                <span className="min-w-0 flex-1 text-foreground/90 [overflow-wrap:anywhere]">
                  <InlineText text={cell} />
                </span>
              </div>
            ))}
          </li>
        ))}
      </ul>
      <div className={cn(TRAY, "mt-5 hidden overflow-x-auto rounded-[1.5rem] p-2 sm:block")}>
        <table className="w-full text-left text-[13.5px]">
          <thead>
            <tr className={WELL}>
              {columns.map((column) => (
                <th key={column} className="whitespace-nowrap px-4 py-2.5 font-medium text-muted-foreground first:rounded-l-full last:rounded-r-full">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-foreground/[0.06]">
            {rows.map((row, rowIndex) => (
              <tr key={row.join("|")}>
                {row.map((cell, index) => (
                  <td key={`${row[0]}-${index}`} className={cn("px-4 py-3 align-top", index === 0 ? firstCell : "text-muted-foreground")}>
                    {index === 0 ? <FirstCell text={cell} href={rowLinks?.[rowIndex]} /> : <InlineText text={cell} />}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionShell>
  );
}
