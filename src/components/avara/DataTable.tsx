import { useEffect, useRef, type ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { blurIn, useHoverPill } from "./motion";
import { WELL } from "./styles";

export interface DataColumn<T> {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  /** Classes for the header and every cell, e.g. to hide the column on small screens. */
  className?: string;
}

const ENDS = "first:rounded-l-[1.1rem] last:rounded-r-[1.1rem]";

/**
 * The Avara UI table look (MIT) for rows the server already filtered and paged:
 * a rounded header band, a highlight that slides between rows, rows that blur in.
 */
export function DataTable<T extends { id: string }>({
  columns,
  rows,
  loading,
  stale,
  onRowClick,
  rowTestId,
  rowClassName,
}: {
  columns: DataColumn<T>[];
  rows: T[];
  /** First load: shows placeholder rows. */
  loading?: boolean;
  /** Newer rows are on the way: dims the current ones. */
  stale?: boolean;
  onRowClick?: (row: T) => void;
  rowTestId?: (row: T) => string;
  rowClassName?: (row: T) => string | false;
}) {
  const bodyRef = useRef<HTMLTableSectionElement>(null);
  const { containerProps, pillRef, hide } = useHoverPill<HTMLDivElement>();
  const signature = rows.map((row) => row.id).join("|");

  useEffect(() => {
    hide();
    blurIn(Array.from(bodyRef.current?.querySelectorAll<HTMLElement>("tr[data-pill]") ?? []));
  }, [signature, hide]);

  return (
    <div {...containerProps} className="relative overflow-x-auto overflow-y-hidden px-3 [scrollbar-width:thin]">
      <span ref={pillRef} aria-hidden className="pointer-events-none absolute left-0 top-0 rounded-[1.1rem] bg-foreground/[0.04] opacity-0" />
      <table aria-busy={loading || stale} className="relative w-full border-separate border-spacing-0 text-[13.5px]">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col" className={cn("px-3 py-2.5 text-left sm:px-4 text-xs font-medium text-muted-foreground", WELL, ENDS, column.className)}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody ref={bodyRef} className={cn("transition-opacity duration-300 before:block before:h-2", stale && "opacity-50")}>
          {loading
            ? Array.from({ length: 8 }, (_, i) => (
                <tr key={i}>
                  {columns.map((column) => (
                    <td key={column.key} className={cn("px-3 py-4 sm:px-4", column.className)}>
                      <Skeleton className="h-4 w-full max-w-[160px] rounded-full" />
                    </td>
                  ))}
                </tr>
              ))
            : rows.map((row) => (
                <tr
                  key={row.id}
                  data-pill
                  data-testid={rowTestId?.(row)}
                  onClick={onRowClick && (() => onRowClick(row))}
                  className={cn(onRowClick && "cursor-pointer", rowClassName?.(row))}
                >
                  {columns.map((column) => (
                    <td key={column.key} className={cn("px-3 py-2.5 align-middle sm:px-4", ENDS, column.className)}>
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  );
}
