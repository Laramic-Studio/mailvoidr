import { Ban, Eye, RotateCw } from 'lucide-react';
import type { DataColumn } from '@/components/avara/DataTable';
import { IconAction } from '@/components/avara/IconAction';
import { StatusPill } from '@/components/avara/StatusPill';
import { Tag } from '@/components/avara/Tag';
import type { ApiKeyActions } from '@/hooks/useApiKeyActions';
import type { ApiKey } from '@/types';

const formatDate = (value: string | null) => (value ? new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'Never');

export function keyColumns(actions: ApiKeyActions, canManage: boolean): DataColumn<ApiKey>[] {
  return [
    {
      key: 'name',
      header: 'Name',
      cell: (key) => (
        <div className="max-w-[40vw] sm:max-w-[260px]">
          <span className="block truncate font-medium">{key.name}</span>
          <span className="mt-0.5 block truncate font-code text-[12px] text-muted-foreground">{key.key_prefix}••••••••</span>
        </div>
      ),
    },
    {
      key: 'scopes',
      header: 'Scopes',
      className: 'hidden lg:table-cell',
      cell: (key) => (
        <div className="flex flex-wrap gap-1">
          {key.scopes.map((scope) => (
            <Tag key={scope}>{scope}</Tag>
          ))}
        </div>
      ),
    },
    {
      key: 'created',
      header: 'Created',
      className: 'hidden xl:table-cell whitespace-nowrap',
      cell: (key) => (
        <>
          <span className="block">{key.created_by ?? '—'}</span>
          <span className="mt-0.5 block text-[12.5px] tabular-nums text-muted-foreground">{formatDate(key.created_at)}</span>
        </>
      ),
    },
    { key: 'used', header: 'Last used', className: 'hidden md:table-cell whitespace-nowrap tabular-nums text-muted-foreground', cell: (key) => formatDate(key.last_used_at) },
    { key: 'requests', header: 'Requests', className: 'hidden sm:table-cell tabular-nums', cell: (key) => key.requests_count.toLocaleString() },
    {
      key: 'actions',
      header: <span className="sr-only">Actions</span>,
      className: 'w-px whitespace-nowrap text-right',
      cell: (key) => {
        if (key.is_revoked) return <StatusPill status="revoked" />;
        if (!canManage) return null;
        return (
          <div className="flex justify-end">
            {/* The span keeps the hint readable while the button is off. */}
            <span title={key.can_reveal ? undefined : 'Rotate this key to enable viewing'}>
              <IconAction icon={Eye} label="View key" disabled={!key.can_reveal} onClick={() => actions.view(key)} />
            </span>
            <IconAction icon={RotateCw} label="Rotate" onClick={() => actions.setRotating(key)} />
            <IconAction icon={Ban} label="Revoke" className="text-destructive hover:text-destructive" onClick={() => actions.setRevoking(key)} />
          </div>
        );
      },
    },
  ];
}
