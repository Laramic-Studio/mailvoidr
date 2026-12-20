import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCampaignMutations } from '@/hooks/useNewsletter';
import { report } from '@/lib/report';
import type { Campaign } from '@/types/newsletter';

/** When the campaign goes out, and the final confirmation. */
export function useCampaignSend(campaign: Campaign) {
  const navigate = useNavigate();
  const { schedule, send } = useCampaignMutations();
  const [later, setLater] = useState(campaign.status === 'scheduled');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('09:00');
  const [timezone, setTimezone] = useState(campaign.timezone || 'Africa/Lagos');
  const [confirming, setConfirming] = useState(false);

  async function confirm() {
    const done = later
      ? await report(() => schedule.mutateAsync({ id: campaign.id, send_at: `${date}T${time}:00`, timezone }), 'Campaign scheduled.', 'Could not schedule the campaign.')
      : await report(() => send.mutateAsync(campaign.id), 'Campaign sent.', 'Could not send the campaign.');
    if (!done) return;
    setConfirming(false);
    // Leaves "?edit=1", so a rescheduled campaign shows its summary.
    navigate(`/dashboard/campaigns/${campaign.id}`, { replace: true });
  }

  return {
    later, setLater, date, setDate, time, setTime, timezone, setTimezone,
    confirming, setConfirming, confirm,
    ready: !later || (date !== '' && time !== ''),
    pending: schedule.isPending || send.isPending,
  };
}
