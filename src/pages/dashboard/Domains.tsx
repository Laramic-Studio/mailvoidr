import { Plus } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { ConfirmDeleteDialog } from '@/components/ConfirmDeleteDialog';
import { AddDomainDialog } from '@/components/domains/AddDomainDialog';
import { DomainDrawer } from '@/components/domains/DomainDrawer';
import { DomainsCard } from '@/components/domains/DomainsCard';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { PageHeader } from '@/components/PageHeader';
import { useDomainActions } from '@/hooks/useDomainActions';
import { useDomains } from '@/hooks/useDomains';
import type { VerifiedDomain } from '@/types';

const NO_DOMAINS: VerifiedDomain[] = [];

export default function Domains() {
  const query = useDomains();
  const actions = useDomainActions();
  const domains = query.data?.data ?? NO_DOMAINS;
  const { removing } = actions;

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="Operate"
        title="Domains"
        description="Verify custom sending domains with SPF, DKIM, and ownership DNS records."
        actions={
          <PillButton primary icon={Plus} data-testid="domain-add-btn" onClick={() => actions.setAdding(true)}>
            Add domain
          </PillButton>
        }
      />
      <DomainsCard query={query} domains={domains} actions={actions} />
      <DomainDrawer domains={domains} actions={actions} />
      <AddDomainDialog actions={actions} />
      <ConfirmDeleteDialog
        open={Boolean(removing)}
        onOpenChange={(open) => !open && actions.setRemoving(null)}
        resourceName={removing?.domain ?? ''}
        resourceLabel="domain"
        title="Remove domain"
        description={removing ? `Sending from ${removing.domain} will stop working. Type the domain name below to confirm removal.` : undefined}
        confirmLabel="Remove domain"
        onConfirm={actions.removeDomain}
        isPending={actions.removePending}
        testId="domain-delete-dialog"
      />
    </DashboardLayout>
  );
}
