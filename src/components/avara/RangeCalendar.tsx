import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker, type DateRange } from "react-day-picker";
import { cn } from "@/lib/utils";
import { FOCUS, WELL, WELL_HOVER } from "./styles";

const CLASSES = {
  months: "flex flex-col gap-8 sm:flex-row",
  month: "space-y-3",
  caption: "relative flex h-8 items-center justify-center",
  caption_label: "text-[13.5px] font-medium",
  nav_button: cn("absolute top-0 grid h-8 w-8 place-items-center rounded-full transition-colors disabled:opacity-30", WELL, WELL_HOVER, FOCUS),
  nav_button_previous: "left-0",
  nav_button_next: "right-0",
  table: "border-collapse",
  head_row: "flex",
  head_cell: "w-9 text-[11.5px] font-normal text-muted-foreground",
  row: "mt-1 flex",
  cell: "h-9 w-9 p-0",
  day: cn("h-9 w-9 rounded-full text-[13px] tabular-nums transition-colors hover:bg-foreground/[0.08]", FOCUS),
  day_today: "font-semibold text-primary",
  day_disabled: "pointer-events-none opacity-30",
  day_hidden: "invisible",
  day_selected: "bg-primary text-primary-foreground hover:bg-primary",
  day_range_middle: "!rounded-none !bg-primary/15 !text-foreground",
};

/** A calendar for picking a start and an end day: two months side by side, one on phones. */
export function RangeCalendar({
  range,
  onChange,
}: {
  range: DateRange | undefined;
  onChange: (range: DateRange | undefined) => void;
}) {
  const today = new Date();
  const months = window.matchMedia("(min-width: 640px)").matches ? 2 : 1;
  const firstMonth = new Date(today.getFullYear(), today.getMonth() - (months - 1));

  return (
    <DayPicker
      mode="range"
      numberOfMonths={months}
      selected={range}
      onSelect={onChange}
      defaultMonth={range?.from ?? firstMonth}
      toMonth={today}
      disabled={{ after: today }}
      className="flex justify-center"
      classNames={CLASSES}
      components={{ IconLeft: () => <ChevronLeft className="h-4 w-4" />, IconRight: () => <ChevronRight className="h-4 w-4" /> }}
    />
  );
}
