import { Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { DataColumn } from '@/components/avara/DataTable';
import { IconAction } from '@/components/avara/IconAction';
import { StatusPill } from '@/components/newsletter/StatusPill';
import { campaignReasonLine, campaignScheduleLabel, formatCount, formatRate } from '@/lib/newsletter/format';
import type { Campaign, NewsletterSettings } from '@/types/newsletter';

/** "12 Dec 2026, 09:00 Africa/Lagos" on two lines, so the zone never crowds the time. */
function When({ campaign }: { campaign: Campaign }) {
  const label = campaignScheduleLabel(campaign);
  const cut = label.lastIndexOf(' ');
  if (cut < 0) return <>{label}</>;
  return (
    <span className="whitespace-nowrap tabular-nums">
      {label.slice(0, cut)}
      <span className="block text-[12px] text-muted-foreground">{label.slice(cut + 1).replace(/_/g, ' ')}</span>
    </span>
  );
}

/** `onDelete` is left out for people who can only look. */
export function campaignColumns(settings?: NewsletterSettings, onDelete?: (campaign: Campaign) => void): DataColumn<Campaign>[] {
  const policy = { bouncePausePercent: settings?.bounce_pause_percent, complaintPausePercent: settings?.complaint_pause_percent };
  return [
    {
      key: 'name',
      header: 'Name',
      cell: (campaign) => {
        const under = campaignReasonLine(campaign, policy) ?? campaign.subject;
        return (
          <Link to={`/dashboard/campaigns/${campaign.id}`} onClick={(event) => event.stopPropagation()} className="block max-w-[46vw] outline-none sm:max-w-[240px] 2xl:max-w-[300px]">
            <span className="block truncate font-medium">{campaign.name}</span>
            {under && <span title={under} className="mt-0.5 block truncate text-[12.5px] text-muted-foreground">{under}</span>}
          </Link>
        );
      },
    },
    // On phones this is the last column showing, so it takes the header's rounded end.
    { key: 'status', header: 'Status', className: 'max-sm:rounded-r-[1.1rem]', cell: (campaign) => <StatusPill status={campaign.status} /> },
    { key: 'audience', header: 'Audience', className: 'hidden lg:table-cell', cell: (campaign) => <span className="block max-w-36 truncate">{campaign.audience_name || '—'}</span> },
    { key: 'recipients', header: 'Recipients', className: 'hidden md:table-cell tabular-nums', cell: (campaign) => formatCount(campaign.total_recipients ?? campaign.eligible_count) },
    { key: 'clicks', header: 'Click rate', className: 'hidden md:table-cell tabular-nums', cell: (campaign) => formatRate(campaign.click_rate) },
    { key: 'when', header: 'Send time', className: 'hidden sm:table-cell', cell: (campaign) => <When campaign={campaign} /> },
    ...(onDelete ? [{
      key: 'actions',
      header: <span className="sr-only">Actions</span>,
      className: 'hidden sm:table-cell w-px text-right',
      cell: (campaign: Campaign) => campaign.can_delete && (
        <IconAction icon={Trash2} label={`Delete ${campaign.name}`} data-testid={`campaign-delete-${campaign.id}`} className="hover:text-destructive" onClick={() => onDelete(campaign)} />
      ),
    }] : []),
  ];
}
