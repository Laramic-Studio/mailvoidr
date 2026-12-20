import type { ReactNode } from "react";
import { EmptyState, EmptyStateButton } from "@/components/EmptyState";
import { QueryErrorState } from "@/components/QueryErrorState";
import { DataTable, type DataColumn } from "./DataTable";
import { TRAY } from "./styles";

interface ListQuery {
  isPending: boolean;
  isError: boolean;
  isFetching: boolean;
  isPlaceholderData: boolean;
  error: unknown;
  refetch: () => unknown;
}

/** A list in one raised card: filters on top, then the table, or what to show when there is none. */
export function TableCard<T extends { id: string }>({
  subject,
  query,
  toolbar,
  rows,
  columns,
  empty,
  filtered = false,
  onClearFilters,
  footer,
  ...table
}: {
  /** What the list holds, in the plural: "domains". */
  subject: string;
  query: ListQuery;
  /** Search and filters. Leave it out for a short list. */
  toolbar?: ReactNode;
  rows: T[];
  columns: DataColumn<T>[];
  /** Shown when there is nothing at all. */
  empty: ReactNode;
  /** Whether a search or filter is on, so an empty list means "no match". */
  filtered?: boolean;
  onClearFilters?: () => void;
  /** Under the rows, such as a TablePager. */
  footer?: ReactNode;
  onRowClick?: (row: T) => void;
  rowTestId?: (row: T) => string;
  rowClassName?: (row: T) => string | false;
}) {
  const body = () => {
    if (query.isError) {
      return <QueryErrorState error={query.error} subject={subject} onRetry={() => void query.refetch()} retrying={query.isFetching} />;
    }
    if (query.isPending || rows.length > 0) {
      return <DataTable columns={columns} rows={rows} loading={query.isPending} stale={query.isPlaceholderData} {...table} />;
    }
    if (!filtered) return empty;
    return (
      <EmptyState
        art="search"
        title={`No ${subject} match`}
        description="Try a different search or filter."
        action={
          <EmptyStateButton variant="secondary" onClick={onClearFilters}>
            Clear filters
          </EmptyStateButton>
        }
      />
    );
  };

  return (
    <section aria-label={subject} className={TRAY}>
      {toolbar ? <div className="grid gap-3 p-4 sm:px-6 sm:pt-6 md:grid-cols-[1fr_auto]">{toolbar}</div> : <div className="h-3" />}
      {body()}
      {footer || <div className="h-4" />}
    </section>
  );
}
