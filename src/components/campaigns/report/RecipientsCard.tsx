import { useState } from 'react';
import { Download } from 'lucide-react';
import type { DataColumn } from '@/components/avara/DataTable';
import { PillButton } from '@/components/avara/PillButton';
import { PillTabs } from '@/components/avara/PillTabs';
import { TableCard } from '@/components/avara/TableCard';
import { EmptyState } from '@/components/EmptyState';
import { MetaPager } from '@/components/newsletter/MetaPager';
import { StatusPill } from '@/components/newsletter/StatusPill';
import { useCanEdit } from '@/hooks/useCanEdit';
import { useCampaignRecipients } from '@/hooks/useNewsletter';
import { exportCampaignRecipients } from '@/lib/api/newsletter';
import { saveBlob } from '@/lib/newsletter/download';
import { toastError } from '@/lib/toast';
import type { CampaignRecipient } from '@/types/newsletter';

const FILTERS = [
  { value: '', label: 'All' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'bounced', label: 'Bounced' },
  { value: 'unsubscribed', label: 'Unsubscribed' },
  { value: 'complained', label: 'Marked as spam' },
];

const COLUMNS: DataColumn<CampaignRecipient>[] = [
  { key: 'email', header: 'Email', cell: (row) => <span className="block max-w-[46vw] truncate sm:max-w-none">{row.email}</span> },
  { key: 'status', header: 'Status', cell: (row) => <StatusPill status={row.status} /> },
  { key: 'activity', header: 'Activity', className: 'hidden sm:table-cell text-muted-foreground', cell: (row) => (row.clicked ? 'Clicked' : row.opened ? 'Opened' : '—') },
];

async function download(id: string) {
  try {
    saveBlob(await exportCampaignRecipients(id), `campaign-${id}-recipients.csv`);
  } catch (error) {
    toastError(error, 'Could not export recipients.');
  }
}

/** Everyone the campaign went to, and what happened to each email. */
export function RecipientsCard({ id }: { id: string }) {
  const canEdit = useCanEdit();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const query = useCampaignRecipients(id, status, page);
  const meta = query.data?.meta;
  const choose = (next: string) => {
    setStatus(next);
    setPage(1);
  };

  return (
    <TableCard
      subject="recipients"
      query={query}
      toolbar={
        <>
          <PillTabs label="Filter by status" items={FILTERS} value={status} onChange={choose} testId="recipient-filter" />
          {canEdit && <PillButton icon={Download} onClick={() => void download(id)} className="w-fit">Export CSV</PillButton>}
        </>
      }
      rows={query.data?.data ?? []}
      columns={COLUMNS}
      filtered={status !== ''}
      onClearFilters={() => choose('')}
      empty={<EmptyState art="inbox" title="No recipients yet" description="They appear here once sending starts." />}
      footer={meta && <MetaPager meta={meta} busy={query.isFetching} onChange={setPage} testId="recipients" />}
    />
  );
}
