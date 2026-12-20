import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { AudienceDialogs } from '@/components/audiences/AudienceDialogs';
import { AudiencesEmpty } from '@/components/audiences/AudiencesEmpty';
import { audienceColumns } from '@/components/audiences/audienceColumns';
import { PillButton } from '@/components/avara/PillButton';
import { SearchField } from '@/components/avara/SearchField';
import { TableCard } from '@/components/avara/TableCard';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { ImportWizard } from '@/components/newsletter/ImportWizard';
import { SubscriberCapNotice } from '@/components/newsletter/SubscriberLimitNotice';
import { PageHeader } from '@/components/PageHeader';
import { useAudienceActions } from '@/hooks/useAudienceActions';
import { useCanEdit } from '@/hooks/useCanEdit';
import { useAudiences, useNewsletterSettings } from '@/hooks/useNewsletter';

export default function Audiences() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [importing, setImporting] = useState(false);
  const query = useAudiences(search.trim() || undefined);
  const settings = useNewsletterSettings();
  const actions = useAudienceActions();
  const canEdit = useCanEdit();
  const audiences = query.data?.data ?? [];

  return (
    <DashboardLayout>
      <PageHeader
        title="Audiences"
        description="Lists you have consent to email."
        actions={canEdit &&
          <PillButton primary icon={Plus} onClick={() => actions.setCreating(true)}>
            New audience
          </PillButton>
        }
      />
      <div className="mb-4 empty:hidden">
        <SubscriberCapNotice used={settings.data?.subscribers_used} limit={settings.data?.subscriber_limit} />
      </div>
      <TableCard
        subject="audiences"
        query={query}
        toolbar={<SearchField value={search} onChange={setSearch} placeholder="Search audiences" className="md:col-span-2" />}
        rows={audiences}
        columns={audienceColumns(actions)}
        onRowClick={(audience) => navigate(`/dashboard/audiences/${audience.id}`)}
        empty={<AudiencesEmpty onImport={canEdit ? () => setImporting(true) : undefined} />}
        filtered={search.trim() !== ''}
        onClearFilters={() => setSearch('')}
      />
      <AudienceDialogs actions={actions} />
      <ImportWizard
        open={importing}
        onOpenChange={setImporting}
        audiences={audiences}
        settings={settings.data}
        onCreateAudience={actions.createForImport}
      />
    </DashboardLayout>
  );
}
