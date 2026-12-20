import { RefreshCw, Trash2 } from 'lucide-react';
import type { DataColumn } from '@/components/avara/DataTable';
import { IconAction } from '@/components/avara/IconAction';
import { StatusPill } from '@/components/avara/StatusPill';
import type { DomainActions } from '@/hooks/useDomainActions';
import type { VerifiedDomain } from '@/types';
import { domainStatus } from './domainStatus';
import { RecordTags } from './RecordTags';

export function domainColumns(actions: DomainActions): DataColumn<VerifiedDomain>[] {
  return [
    {
      key: 'domain',
      header: 'Domain',
      cell: (domain) => (
        // The row is clickable too; this button is how keyboard users reach it.
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            actions.setOpenId(domain.id);
          }}
          className="block max-w-[34vw] truncate text-left font-medium outline-none sm:max-w-[320px]"
        >
          {domain.domain}
        </button>
      ),
    },
    { key: 'status', header: 'Status', className: 'max-sm:px-1', cell: (domain) => <StatusPill status={domainStatus(domain)} /> },
    { key: 'records', header: 'DNS records', className: 'hidden md:table-cell', cell: (domain) => <RecordTags records={domain.records} /> },
    {
      key: 'added',
      header: 'Added',
      className: 'hidden lg:table-cell whitespace-nowrap tabular-nums text-muted-foreground',
      cell: (domain) => (domain.created_at ? new Date(domain.created_at).toLocaleDateString([], { dateStyle: 'medium' }) : '—'),
    },
    {
      key: 'actions',
      header: <span className="sr-only">Actions</span>,
      className: 'w-px whitespace-nowrap text-right max-sm:pl-0',
      cell: (domain) => (
        <div className="flex justify-end">
          <IconAction icon={RefreshCw} label="Verify" busy={actions.verifyingId === domain.id} disabled={actions.verifyingId === domain.id} onClick={() => void actions.verifyDomain(domain.id)} />
          <IconAction icon={Trash2} label="Remove" onClick={() => actions.setRemoving(domain)} />
        </div>
      ),
    },
  ];
}
