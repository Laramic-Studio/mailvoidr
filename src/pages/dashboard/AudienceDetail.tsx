import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { PanelSkeleton } from '@/components/avara/PanelSkeleton';
import { PillTabs } from '@/components/avara/PillTabs';
import { AudienceDialogs } from '@/components/audiences/AudienceDialogs';
import { AddSubscriberDialog } from '@/components/audiences/detail/AddSubscriberDialog';
import { AudienceHeaderActions } from '@/components/audiences/detail/AudienceHeaderActions';
import { AudienceMetrics } from '@/components/audiences/detail/AudienceMetrics';
import { AudienceSettings } from '@/components/audiences/detail/AudienceSettings';
import { SubscribersCard } from '@/components/audiences/detail/SubscribersCard';
import { BackLink } from '@/components/BackLink';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { ImportWizard } from '@/components/newsletter/ImportWizard';
import { SubscriberCapNotice } from '@/components/newsletter/SubscriberLimitNotice';
import { PageHeader } from '@/components/PageHeader';
import { QueryErrorState } from '@/components/QueryErrorState';
import { FormsCard } from '@/components/signup-forms/FormsCard';
import { NewFormDialog } from '@/components/signup-forms/NewFormDialog';
import { useAudienceActions } from '@/hooks/useAudienceActions';
import { useCanEdit } from '@/hooks/useCanEdit';
import { useAudience, useNewsletterSettings } from '@/hooks/useNewsletter';

const TABS = [{ value: 'subscribers', label: 'Subscribers' }, { value: 'forms', label: 'Signup forms' }];

export default function AudienceDetail() {
  const { id = '' } = useParams();
  const canEdit = useCanEdit();
  const query = useAudience(id);
  const settings = useNewsletterSettings().data;
  const actions = useAudienceActions();
  const [tab, setTab] = useState('subscribers');
  const [open, setOpen] = useState<'add' | 'import' | 'form' | null>(null);
  const audience = query.data?.audience;

  return (
    <DashboardLayout>
      <BackLink to="/dashboard/audiences">Audiences</BackLink>
      {audience ? (
        <>
          <PageHeader
            title={audience.name}
            description={audience.description ?? undefined}
            actions={canEdit && <AudienceHeaderActions onAdd={() => setOpen('add')} onImport={() => setOpen('import')} onExport={() => void actions.exportCsv(audience)} />}
          />
          <div className="space-y-5">
            <SubscriberCapNotice used={settings?.subscribers_used} limit={settings?.subscriber_limit} />
            <AudienceMetrics audience={audience} purgeDays={settings?.pending_purge_days} />
            <PillTabs testId="audience-tab" label="Audience section" items={canEdit ? [...TABS, { value: 'settings', label: 'Settings' }] : TABS} value={tab} onChange={setTab} />
            {tab === 'subscribers' && <SubscribersCard key={id} audienceId={id} onAdd={canEdit ? () => setOpen('add') : undefined} />}
            {tab === 'forms' && <FormsCard audienceId={id} onCreate={canEdit ? () => setOpen('form') : undefined} />}
            {tab === 'settings' && <AudienceSettings key={id} audience={audience} onDelete={() => actions.setDeleting(audience)} />}
          </div>
          <AddSubscriberDialog open={open === 'add'} onClose={() => setOpen(null)} audienceId={id} />
          <NewFormDialog open={open === 'form'} onClose={() => setOpen(null)} audienceId={id} />
          <ImportWizard open={open === 'import'} onOpenChange={(next) => setOpen(next ? 'import' : null)} audiences={[audience]} defaultAudienceId={id} settings={settings} />
          <AudienceDialogs actions={actions} />
        </>
      ) : query.isError ? (
        <QueryErrorState error={query.error} subject="this audience" onRetry={() => void query.refetch()} retrying={query.isFetching} framed />
      ) : (
        <PanelSkeleton label="Loading audience" />
      )}
    </DashboardLayout>
  );
}
