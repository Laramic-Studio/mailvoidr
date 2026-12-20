import { useState } from 'react';
import { downloadAnalyticsExport } from '@/lib/api/analytics';
import { toastError, toastSuccess } from '@/lib/toast';
import type { EmailLogFilters } from '@/hooks/useEmailLogFilters';

/** Downloads the sends CSV for the chosen dates. "All time" exports the last 90 days. */
export function useSendsExport(dates: EmailLogFilters['dates']) {
  const [exporting, setExporting] = useState(false);

  async function exportCsv() {
    setExporting(true);
    try {
      await downloadAnalyticsExport('sends', dates.period || dates.from ? dates : { period: '90d' });
      toastSuccess('Sends CSV downloaded.');
    } catch (error) {
      toastError(error, 'Could not export CSV.');
    } finally {
      setExporting(false);
    }
  }

  return { exporting, exportCsv };
}
