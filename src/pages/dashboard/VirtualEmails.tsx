import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Copy, Plus, Trash2 } from 'lucide-react';
import type { DataColumn } from '@/components/avara/DataTable';
import { IconAction } from '@/components/avara/IconAction';
import { PillButton } from '@/components/avara/PillButton';
import { SearchField } from '@/components/avara/SearchField';
import { StatusPill } from '@/components/avara/StatusPill';
import { TableCard } from '@/components/avara/TableCard';
import { FormSelect } from '@/components/form/FormSelect';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { PageHeader } from '@/components/PageHeader';
import { VirtualEmailCreateDialog } from '@/components/dashboard/VirtualEmailCreateDialog';
import { VirtualEmailsEmptyState } from '@/components/dashboard/VirtualEmailsEmptyState';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { formatVirtualEmailDate, formatVirtualEmailTtl } from '@/constants/virtual-emails';
import { useVirtualEmailMutations, useVirtualEmails } from '@/hooks/useVirtualEmails';
import { toastError, toastSuccess } from '@/lib/toast';
import type { VirtualEmail } from '@/types';

export default function VirtualEmails() {
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'expired' | 'paused'>('all');
  const [deleteTarget, setDeleteTarget] = useState<VirtualEmail | null>(null);
  const query = useVirtualEmails(search.trim() || undefined);
  const { remove } = useVirtualEmailMutations();
  const virtualEmails = (query.data?.data ?? []).filter((item) => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'expired') return item.is_expired;
    if (statusFilter === 'active') return item.is_active && !item.is_expired;
    return !item.is_active && !item.is_expired;
  });

  async function copyAddress(address: string) {
    try {
      await navigator.clipboard.writeText(address);
      toastSuccess('Address copied.');
    } catch {
      toastError(new Error('Clipboard access is unavailable.'), 'Could not copy address');
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;

    try {
      await remove.mutateAsync(deleteTarget.id);
      toastSuccess('Virtual email deleted.');
      setDeleteTarget(null);
    } catch (err) {
      toastError(err, 'Could not delete virtual email');
    }
  }

  const columns: DataColumn<VirtualEmail>[] = [
    {
      key: 'address',
      header: 'Address',
      cell: (item) => (
        <div className="min-w-0">
          <Link
            to={`/dashboard/virtual-emails/${item.id}`}
            className="block max-w-[40vw] truncate font-medium text-foreground outline-none hover:text-primary sm:max-w-[320px]"
          >
            {item.email_address}
          </Link>
          <span className="mt-1 block truncate text-[11.5px] text-muted-foreground">
            {item.label || 'No label'}
          </span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      className: 'hidden sm:table-cell',
      cell: (item) => (
        <StatusPill
          status={item.is_expired ? 'expired' : item.is_active ? 'active' : 'paused'}
          label={item.is_expired ? 'Expired' : item.is_active ? 'Active' : 'Paused'}
        />
      ),
    },
    {
      key: 'messages',
      header: 'Messages',
      cell: (item) => (
        <span className="whitespace-nowrap font-mono text-[12px] tabular-nums">
          {item.messages_count.toLocaleString()}
          {item.unread_count > 0 && <span className="ml-1.5 text-primary">· {item.unread_count} unread</span>}
        </span>
      ),
    },
    {
      key: 'ttl',
      header: 'TTL',
      className: 'hidden md:table-cell whitespace-nowrap text-muted-foreground',
      cell: (item) => (
        <span className="inline-flex items-center gap-1.5 font-mono text-[11.5px]">
          <Clock className="h-3 w-3" />
          {formatVirtualEmailTtl(item.expires_at, item.is_expired)}
        </span>
      ),
    },
    {
      key: 'created',
      header: 'Created',
      className: 'hidden lg:table-cell whitespace-nowrap text-muted-foreground',
      cell: (item) => <span className="font-mono text-[11.5px]">{formatVirtualEmailDate(item.created_at)}</span>,
    },
    {
      key: 'actions',
      header: <span className="sr-only">Actions</span>,
      className: 'w-px whitespace-nowrap text-right max-sm:pl-0',
      cell: (item) => (
        <div className="flex justify-end">
          <IconAction icon={Copy} label={`Copy ${item.email_address}`} onClick={() => void copyAddress(item.email_address)} />
          <IconAction
            icon={Trash2}
            label={`Delete ${item.email_address}`}
            data-testid={`virtual-email-delete-${item.id}`}
            className="hover:text-destructive"
            onClick={() => setDeleteTarget(item)}
          />
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="Developer"
        title="Virtual emails"
        description="Disposable addresses for signup flows, OTPs, and staging. Messages are captured in Mailvoidr for testing."
        actions={
          <PillButton primary icon={Plus} data-testid="virtual-email-create-btn" onClick={() => setShowCreate(true)}>
            Create virtual email
          </PillButton>
        }
      />

      <TableCard
        subject="virtual emails"
        query={query}
        toolbar={
          <div className="grid gap-3 sm:grid-cols-[1fr_13rem]">
            <SearchField
              testId="virtual-email-search"
              value={search}
              onChange={setSearch}
              placeholder="Search virtual emails"
            />
            <FormSelect
              data-testid="virtual-email-status-filter"
              value={statusFilter}
              onValueChange={(value) => setStatusFilter(value as 'all' | 'active' | 'expired' | 'paused')}
              options={[
                { value: 'all', label: 'All statuses' },
                { value: 'active', label: 'Active' },
                { value: 'expired', label: 'Expired' },
                { value: 'paused', label: 'Paused' },
              ]}
              ariaLabel="Virtual inbox status"
            />
          </div>
        }
        rows={virtualEmails}
        columns={columns}
        rowTestId={(item) => `virtual-email-row-${item.id}`}
        empty={<VirtualEmailsEmptyState variant="empty" onCreate={() => setShowCreate(true)} />}
        filtered={Boolean(search.trim()) || statusFilter !== 'all'}
        onClearFilters={() => {
          setSearch('');
          setStatusFilter('all');
        }}
      />

      <VirtualEmailCreateDialog open={showCreate} onOpenChange={setShowCreate} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete virtual email?"
        description={
          <>
            This permanently deletes <span className="text-foreground">{deleteTarget?.email_address}</span> and all captured messages.
          </>
        }
        confirmLabel="Delete address"
        confirmTestId="virtual-email-delete-confirm"
        pending={remove.isPending}
        onConfirm={() => void handleDeleteConfirm()}
      />
    </DashboardLayout>
  );
}
