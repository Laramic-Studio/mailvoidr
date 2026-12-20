import { ChevronLeft, ChevronRight } from "lucide-react";
import { PillButton } from "./PillButton";
import { PillTabs } from "./PillTabs";

const WINDOW = 5;

/** Up to five page numbers, centred on the current page where possible. */
function pageItems(page: number, lastPage: number) {
  const span = Math.min(WINDOW, lastPage);
  const start = Math.min(Math.max(1, page - Math.floor(span / 2)), lastPage - span + 1);
  return Array.from({ length: span }, (_, i) => ({ value: String(start + i), label: String(start + i), ariaLabel: `Page ${start + i}` }));
}

/** "1–25 of 312" and the page controls. Adapted from Avara UI (MIT). */
export function TablePager({
  page,
  lastPage,
  perPage,
  total,
  busy,
  onChange,
  testId,
}: {
  page: number;
  lastPage: number;
  perPage: number;
  total: number;
  busy?: boolean;
  onChange: (page: number) => void;
  testId: string;
}) {
  const from = (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, total);

  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 px-6 pb-5 pt-4">
      <p aria-live="polite" className="text-[13px] tabular-nums text-muted-foreground">
        {from.toLocaleString()}–{to.toLocaleString()} of {total.toLocaleString()}
      </p>
      {lastPage > 1 && (
        <nav aria-label="Pages" className="flex items-center gap-2">
          <PillButton icon={ChevronLeft} aria-label="Previous page" data-testid={`${testId}-prev`} disabled={page <= 1 || busy} onClick={() => onChange(page - 1)} />
          <PillTabs label="Choose a page" items={pageItems(page, lastPage)} value={String(page)} disabled={busy} onChange={(value) => onChange(Number(value))} />
          <PillButton icon={ChevronRight} aria-label="Next page" data-testid={`${testId}-next`} disabled={page >= lastPage || busy} onClick={() => onChange(page + 1)} />
        </nav>
      )}
    </footer>
  );
}
