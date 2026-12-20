import { useRef, useState } from "react";
import type { DateRange } from "react-day-picker";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { spanLabel, type DateSpan } from "@/lib/date-range";
import { cn } from "@/lib/utils";
import { PillButton } from "./PillButton";
import { PillTabs, type PillTab } from "./PillTabs";
import { RangeCalendar } from "./RangeCalendar";
import { MENU_PANEL } from "./styles";

const daysIn = ({ from, to }: DateSpan) => Math.round((to.getTime() - from.getTime()) / 86_400_000) + 1;

/** Quick periods, plus a calendar for any other dates. */
export function DateFilter({
  periods,
  value,
  onPeriod,
  onRange,
  note,
  maxDays = Infinity,
  testId,
}: {
  periods: readonly PillTab[];
  /** The chosen period, or the chosen dates. */
  value: string | DateSpan;
  onPeriod: (period: string) => void;
  onRange: (range: DateSpan) => void;
  /** Shown under the chosen dates in the calendar. */
  note?: string;
  /** The longest stretch that can be chosen. */
  maxDays?: number;
  testId: string;
}) {
  const anchor = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange>();
  const range = typeof value === "object" ? value : undefined;
  const picked = draft?.from ? { from: draft.from, to: draft.to ?? draft.from } : undefined;
  const tooLong = Boolean(picked && daysIn(picked) > maxDays);

  const choose = (next: string) => {
    if (next !== "custom") return onPeriod(next);
    setDraft(range);
    setOpen(true);
  };

  const apply = () => {
    if (!picked) return;
    onRange(picked);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverAnchor ref={anchor} className="min-w-0 max-w-full">
        <PillTabs
          testId={testId}
          label="Filter by date"
          items={[...periods, { value: "custom", label: range ? spanLabel(range) : "Custom" }]}
          value={range ? "custom" : (value as string)}
          onChange={choose}
        />
      </PopoverAnchor>
      <PopoverContent
        align="end"
        sideOffset={8}
        aria-label="Choose dates"
        data-testid={`${testId}-calendar`}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          if (document.activeElement === document.body) anchor.current?.querySelector<HTMLElement>('[data-value="custom"]')?.focus();
        }}
        className={cn(MENU_PANEL, "max-h-[var(--radix-popover-content-available-height)] w-auto max-w-[calc(100vw-1rem)] overflow-y-auto border-0 p-5")}
      >
        <RangeCalendar range={draft} onChange={setDraft} />
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-[13px]">
            <p className="font-medium">{picked ? spanLabel(picked) : "Pick a start and end day"}</p>
            {tooLong || note ? <p className="mt-0.5 text-[12px] text-muted-foreground">{tooLong ? `Choose ${maxDays} days or fewer.` : note}</p> : null}
          </div>
          <div className="flex gap-2">
            <PillButton onClick={() => setOpen(false)}>Cancel</PillButton>
            <PillButton primary data-testid={`${testId}-apply`} disabled={!picked || tooLong} onClick={apply}>
              Apply
            </PillButton>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
