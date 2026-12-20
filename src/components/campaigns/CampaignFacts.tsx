import { Link } from 'react-router-dom';
import { Facts } from '@/components/avara/Facts';
import { Panel } from '@/components/avara/Panel';
import { campaignScheduleLabel } from '@/lib/newsletter/format';
import { limitLine, type CampaignPolicy } from '@/lib/newsletter/policy';
import { statusLabel } from '@/lib/newsletter/status';
import type { Campaign } from '@/types/newsletter';

export function CampaignFacts({ campaign, policy }: { campaign: Campaign; policy: CampaignPolicy }) {
  const audience = campaign.audience_id ? (
    <Link to={`/dashboard/audiences/${campaign.audience_id}`} className="hover:underline">{campaign.audience_name || 'Open audience'}</Link>
  ) : '—';
  const from = [campaign.from_name, campaign.from_address && `<${campaign.from_address}>`].filter(Boolean).join(' ');

  return (
    <Panel title="Details">
      <Facts
        rows={[
          [campaign.subject_b ? 'Subject A' : 'Subject', campaign.subject || '—'],
          ...(campaign.subject_b ? [['Subject B', campaign.subject_b] as const] : []),
          ...(campaign.ab_status ? [['Subject test', statusLabel(campaign.ab_status)] as const] : []),
          ['From', from || '—'],
          ['Audience', audience],
          ['Send time', campaignScheduleLabel(campaign).replace(/_/g, ' ')],
          ['Sending limit', limitLine(policy) ?? '—'],
        ]}
      />
    </Panel>
  );
}
