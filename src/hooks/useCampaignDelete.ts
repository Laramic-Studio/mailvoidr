import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCampaignMutations } from '@/hooks/useNewsletter';
import { report } from '@/lib/report';
import type { Campaign } from '@/types/newsletter';

const LIST = '/dashboard/campaigns';

/** Deleting a campaign that was never sent. From the campaign's own page it goes back to the list. */
export function useCampaignDelete() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { remove } = useCampaignMutations();
  const [deleting, setDeleting] = useState<Campaign | null>(null);

  return {
    deleting, setDeleting,
    pending: remove.isPending,
    confirm: async () => {
      if (!deleting) return;
      const done = await report(() => remove.mutateAsync(deleting.id), 'Campaign deleted.', 'Could not delete the campaign.');
      if (!done) return;
      setDeleting(null);
      if (pathname !== LIST) navigate(LIST);
    },
  };
}

export type CampaignDelete = ReturnType<typeof useCampaignDelete>;
