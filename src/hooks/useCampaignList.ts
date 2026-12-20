import { useMemo, useState } from 'react';
import { useCampaigns } from '@/hooks/useNewsletter';
import { filterCampaigns } from '@/lib/newsletter/format';
import { CAMPAIGN_LIST_TABS, type CampaignListTab } from '@/lib/newsletter/tabs';

/** Every campaign, narrowed by stage and by name. */
export function useCampaignList() {
  const query = useCampaigns();
  const [tab, setTab] = useState<CampaignListTab>('all');
  const [search, setSearch] = useState('');
  const all = useMemo(() => query.data?.data ?? [], [query.data?.data]);

  const term = search.trim().toLowerCase();
  const rows = useMemo(
    () => filterCampaigns(all, tab).filter((campaign) => `${campaign.name} ${campaign.subject ?? ''}`.toLowerCase().includes(term)),
    [all, tab, term],
  );
  const tabs = CAMPAIGN_LIST_TABS.map(({ id, label }) => {
    const count = id === 'all' ? 0 : filterCampaigns(all, id).length;
    return { value: id, label: count ? `${label} (${count})` : label };
  });

  return {
    query, rows, tabs, tab, search, setSearch,
    setTab: (next: string) => setTab(next as CampaignListTab),
    filtered: all.length > 0 && (tab !== 'all' || term !== ''),
    clear: () => {
      setTab('all');
      setSearch('');
    },
  };
}
