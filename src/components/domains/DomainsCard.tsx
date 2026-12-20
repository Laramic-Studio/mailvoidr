import { Plus } from 'lucide-react';
import { SearchField } from '@/components/avara/SearchField';
import { StatRow } from '@/components/avara/StatRow';
import { TableCard } from '@/components/avara/TableCard';
import { EmptyState, EmptyStateButton } from '@/components/EmptyState';
import { FormSelect } from '@/components/form/FormSelect';
import type { DomainActions } from '@/hooks/useDomainActions';
import type { useDomains } from '@/hooks/useDomains';
import { useListFilter } from '@/hooks/useListFilter';
import type { VerifiedDomain } from '@/types';
import { domainColumns } from './domainColumns';

const STATUSES = [
  { value: 'all', label: 'All statuses' },
  { value: 'verified', label: 'Verified' },
  { value: 'failed', label: 'Needs attention' },
  { value: 'pending', label: 'Pending' },
];

const textOf = (domain: VerifiedDomain) => domain.domain;
const statusOf = (domain: VerifiedDomain) => domain.status;

/** Domain totals and the list. */
export function DomainsCard({ query, domains, actions }: { query: ReturnType<typeof useDomains>; domains: VerifiedDomain[]; actions: DomainActions }) {
  const filter = useListFilter(domains, textOf, statusOf);

  return (
    <>
      <StatRow stats={STATUSES.slice(1).map(({ value, label }) => ({ label, value: domains.filter((domain) => domain.status === value).length }))} />
      <TableCard
        subject="domains"
        query={query}
        toolbar={
          <>
            <SearchField testId="domains-search" value={filter.search} onChange={filter.setSearch} placeholder="Search domains" />
            <FormSelect data-testid="domains-status" ariaLabel="Status" value={filter.status} onValueChange={filter.setStatus} options={STATUSES} className="md:w-52" />
          </>
        }
        rows={filter.visible}
        columns={domainColumns(actions)}
        onRowClick={(domain) => actions.setOpenId(domain.id)}
        rowTestId={(domain) => `domain-row-${domain.id}`}
        empty={
          <EmptyState
            art="domain"
            testId="domains-empty"
            title="Add your first domain"
            description="Use @*.mailvoidr.com without verification, or add a custom domain to send from your own brand."
            action={
              <EmptyStateButton icon={Plus} onClick={() => actions.setAdding(true)} testId="domain-empty-add">
                Add domain
              </EmptyStateButton>
            }
          />
        }
        filtered={filter.active && domains.length > 0}
        onClearFilters={filter.clear}
      />
    </>
  );
}
