import { useMemo, useState } from 'react';
import { spanParams, type DateSpan } from '@/lib/date-range';
import { PERIOD_NAMES } from '@/lib/overview';
import type { DashboardDates, DashboardPeriod } from '@/types';

const PERIODS = Object.entries(PERIOD_NAMES).map(([value, name]) => ({ value, label: value, ariaLabel: `Last ${name}` }));

/** The dates chosen for a report: `dates` for the API, `filter` for DateFilter. */
export function useReportDates() {
  const [date, setDate] = useState<DashboardPeriod | DateSpan>('30d');
  const dates = useMemo<DashboardDates>(() => (typeof date === 'object' ? spanParams(date) : { period: date }), [date]);

  return {
    dates,
    filter: {
      periods: PERIODS,
      value: date,
      maxDays: 366,
      onPeriod: (period: string) => setDate(period as DashboardPeriod),
      onRange: (range: DateSpan) => setDate(range),
    },
  };
}
