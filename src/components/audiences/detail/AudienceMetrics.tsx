import { MetricGrid } from '@/components/campaigns/MetricGrid';
import { formatCount } from '@/lib/newsletter/format';
import type { Audience } from '@/types/newsletter';

export function AudienceMetrics({ audience, purgeDays = 30 }: { audience: Audience; purgeDays?: number }) {
  return (
    <MetricGrid
      metrics={[
        { label: 'Subscribed', value: formatCount(audience.subscribed_count), note: 'Get your campaigns' },
        { label: 'Not confirmed yet', value: formatCount(audience.pending_count), note: `Removed after ${purgeDays} days` },
        { label: 'Unsubscribed', value: formatCount(audience.unsubscribed_count) },
        { label: 'Bounced', value: formatCount(audience.bounced_count), note: `${formatCount(audience.complained_count)} marked as spam` },
      ]}
    />
  );
}
