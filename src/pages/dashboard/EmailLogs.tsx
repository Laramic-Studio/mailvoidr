import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { LogDrawer } from '@/components/email-logs/LogDrawer';
import { LogsDateFilter } from '@/components/email-logs/LogsDateFilter';
import { LogsCard } from '@/components/email-logs/LogsCard';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { PageHeader } from '@/components/PageHeader';
import { useEmailLogFilters } from '@/hooks/useEmailLogFilters';
import { useSends } from '@/hooks/useSends';
import { useSendsExport } from '@/hooks/useSendsExport';

export default function EmailLogs() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useEmailLogFilters();
  const sends = useSends(filters.query);
  const { exporting, exportCsv } = useSendsExport(filters.dates);

  /** The open email lives in the URL, so a link to it works. */
  const openSend = useCallback(
    (id: string | null) =>
      setSearchParams((params) => {
        const next = new URLSearchParams(params);
        if (id) next.set('send', id);
        else next.delete('send');
        return next;
      }),
    [setSearchParams],
  );

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="Operate"
        title="Email logs"
        description="Every email you’ve sent. Open one to see what happened to it."
        actions={
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <LogsDateFilter filters={filters} />
            <PillButton icon={Download} busy={exporting} disabled={exporting} data-testid="logs-export" onClick={exportCsv}>
              Export
            </PillButton>
          </div>
        }
      />
      <LogsCard filters={filters} sends={sends} onOpen={openSend} />
      <LogDrawer id={searchParams.get('send')} onClose={() => openSend(null)} />
    </DashboardLayout>
  );
}
