export interface DateSpan {
  from: Date;
  to: Date;
}

/** Whole days in the reader's own time zone, as exact moments the API can compare. */
export function spanParams({ from, to }: DateSpan) {
  const start = new Date(from);
  const end = new Date(to);
  start.setHours(0, 0, 0, 0);
  end.setHours(23, 59, 59, 999);
  return { from: start.toISOString(), to: end.toISOString() };
}

const day = (date: Date) => date.toLocaleDateString([], { day: 'numeric', month: 'short' });

/** "3 Dec – 10 Dec", or one date when both are the same day. */
export function spanLabel({ from, to }: { from: Date; to?: Date }) {
  return !to || from.toDateString() === to.toDateString() ? day(from) : `${day(from)} – ${day(to)}`;
}
