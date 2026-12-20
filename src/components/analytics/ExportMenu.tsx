import { useState } from 'react';
import { Download, MousePointerClick, Send } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { downloadAnalyticsExport, type AnalyticsExportType } from '@/lib/api/analytics';
import { toastError, toastSuccess } from '@/lib/toast';
import type { DashboardDates } from '@/types';

/** Downloads a CSV for the chosen dates. The server stops at 10,000 rows. */
export function ExportMenu({ dates }: { dates: DashboardDates }) {
  const [exporting, setExporting] = useState(false);

  async function exportCsv(type: AnalyticsExportType) {
    setExporting(true);
    try {
      await downloadAnalyticsExport(type, dates);
      toastSuccess('CSV downloaded.');
    } catch (error) {
      toastError(error, 'Could not export CSV.');
    } finally {
      setExporting(false);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <PillButton icon={Download} busy={exporting} disabled={exporting} data-testid="analytics-export">
          Export
        </PillButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-60">
        <DropdownMenuItem data-testid="analytics-export-sends" onClick={() => void exportCsv('sends')}>
          <Send />
          Sent emails
        </DropdownMenuItem>
        <DropdownMenuItem data-testid="analytics-export-engagement" onClick={() => void exportCsv('engagement')}>
          <MousePointerClick />
          Opens and clicks
        </DropdownMenuItem>
        <p className="px-3 pb-2 pt-1.5 text-[12px] text-muted-foreground">CSV for the chosen dates, up to 10,000 rows</p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
