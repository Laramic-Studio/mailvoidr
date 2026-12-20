import { useState } from 'react';
import { useCampaignMutations } from '@/hooks/useNewsletter';
import { report } from '@/lib/report';

/** Pausing, resuming, cancelling, and choosing the winning subject line. */
export function useCampaignControls(id: string) {
  const { pause, resume, cancel, pickWinner } = useCampaignMutations();
  const [cancelling, setCancelling] = useState(false);
  const run = (action: () => Promise<{ message: string }>) => report(action, 'Campaign updated.', 'Could not update the campaign.');

  return {
    pending: pause.isPending || resume.isPending || cancel.isPending || pickWinner.isPending,
    pause: () => void run(() => pause.mutateAsync(id)),
    resume: () => void run(() => resume.mutateAsync(id)),
    pick: (variant: 'a' | 'b') => void run(() => pickWinner.mutateAsync({ id, variant })),
    cancelling, setCancelling,
    cancel: async () => {
      if (await run(() => cancel.mutateAsync(id))) setCancelling(false);
    },
  };
}

export type CampaignControls = ReturnType<typeof useCampaignControls>;
