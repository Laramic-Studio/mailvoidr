import { PillLink } from '@/components/avara/PillLink';
import { PillTabs } from '@/components/avara/PillTabs';
import { SearchField } from '@/components/avara/SearchField';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { PageHeader } from '@/components/PageHeader';
import { MarketplacePreviewDialog } from '@/components/templates/marketplace/MarketplacePreviewDialog';
import { TemplateGrid } from '@/components/templates/marketplace/TemplateGrid';
import { useMarketplaceActions } from '@/hooks/useMarketplaceActions';
import { useMarketplaceList } from '@/hooks/useMarketplaceList';
import { MARKETPLACE_CATEGORIES } from '@/lib/templates/marketplace';

export default function TemplateMarketplace() {
  const list = useMarketplaceList();
  const actions = useMarketplaceActions(list.items);

  return (
    <DashboardLayout>
      <PageHeader
        title="Template marketplace"
        description="Free emails shared by other MailVoidr users. Add one to get your own copy to edit."
        actions={<PillLink to="/dashboard/templates">My templates</PillLink>}
      />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchField testId="marketplace-search" value={list.search} onChange={list.setSearch} placeholder="Search templates" className="w-full sm:max-w-sm" />
        <PillTabs testId="marketplace-category" label="Type of email" items={MARKETPLACE_CATEGORIES} value={list.category} onChange={list.setCategory} />
      </div>
      <TemplateGrid list={list} actions={actions} />
      <MarketplacePreviewDialog actions={actions} />
    </DashboardLayout>
  );
}
