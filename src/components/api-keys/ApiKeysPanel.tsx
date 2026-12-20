import { SearchField } from '@/components/avara/SearchField';
import { StatRow } from '@/components/avara/StatRow';
import { TableCard } from '@/components/avara/TableCard';
import { ApiKeyCreateDialog } from '@/components/dashboard/ApiKeyCreateDialog';
import { FormSelect } from '@/components/form/FormSelect';
import type { ApiKeyEnvironment } from '@/constants/api-keys';
import { useApiKeyActions } from '@/hooks/useApiKeyActions';
import { useApiKeys } from '@/hooks/useApiKeys';
import { useListFilter } from '@/hooks/useListFilter';
import type { ApiKey } from '@/types';
import { ApiKeyDialogs } from './ApiKeyDialogs';
import { ApiKeysEmpty } from './ApiKeysEmpty';
import { keyColumns } from './keyColumns';

const STATUSES = [
  { value: 'all', label: 'All keys' },
  { value: 'active', label: 'Active' },
  { value: 'revoked', label: 'Revoked' },
];

const NO_KEYS: ApiKey[] = [];
const textOf = (key: ApiKey) => `${key.name} ${key.key_prefix} ${key.created_by ?? ''} ${key.scopes.join(' ')}`;
const statusOf = (key: ApiKey) => (key.is_revoked ? 'revoked' : 'active');

/** The live or the test keys: totals, the list, and everything you can do to a key. */
export function ApiKeysPanel({
  environment,
  creating,
  onCreatingChange,
}: {
  environment: ApiKeyEnvironment;
  creating: boolean;
  onCreatingChange: (open: boolean) => void;
}) {
  const query = useApiKeys(environment);
  const actions = useApiKeyActions(environment);
  const keys = query.data?.data ?? NO_KEYS;
  const meta = query.data?.meta;
  const filter = useListFilter(keys, textOf, statusOf);
  const revoked = keys.filter((key) => key.is_revoked).length;

  return (
    <>
      <StatRow
        stats={[
          { label: 'Active keys', value: keys.length - revoked },
          { label: 'Revoked', value: revoked },
          { label: 'Total requests', value: keys.reduce((sum, key) => sum + key.requests_count, 0) },
        ]}
      />
      <TableCard
        subject="API keys"
        query={query}
        toolbar={
          <>
            <SearchField testId="apikeys-search" value={filter.search} onChange={filter.setSearch} placeholder="Search by name, token or scope…" />
            <FormSelect data-testid="apikeys-status" ariaLabel="Status" value={filter.status} onValueChange={filter.setStatus} options={STATUSES} className="md:w-48" />
          </>
        }
        rows={filter.visible}
        columns={keyColumns(actions, meta?.can_manage ?? false)}
        rowTestId={(key) => `apikey-row-${key.id}`}
        rowClassName={(key) => key.is_revoked && 'opacity-50'}
        empty={
          <ApiKeysEmpty
            environment={environment}
            canManage={meta?.can_manage ?? false}
            needsLiveSending={environment === 'live' && meta?.can_create_live === false}
            onCreate={() => onCreatingChange(true)}
          />
        }
        filtered={filter.active && keys.length > 0}
        onClearFilters={filter.clear}
      />
      <ApiKeyCreateDialog
        open={creating}
        onOpenChange={onCreatingChange}
        environment={environment}
        availableScopes={meta?.available_scopes?.[environment] ?? []}
        onCreated={(created) => actions.setShown({ title: 'API key created', ...created })}
      />
      <ApiKeyDialogs actions={actions} environment={environment} />
    </>
  );
}
