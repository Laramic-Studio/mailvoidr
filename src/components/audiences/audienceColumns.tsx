import { Link } from 'react-router-dom';
import type { DataColumn } from '@/components/avara/DataTable';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { AudienceActions } from '@/hooks/useAudienceActions';
import { CONFIRMATION_RATE_TOOLTIP, formatCount, formatRate } from '@/lib/newsletter/format';
import type { Audience } from '@/types/newsletter';
import { AudienceMenu } from './AudienceMenu';

export function audienceColumns(actions: AudienceActions): DataColumn<Audience>[] {
  return [
    {
      key: 'name',
      header: 'Name',
      cell: (audience) => (
        <Link to={`/dashboard/audiences/${audience.id}`} onClick={(event) => event.stopPropagation()} className="block max-w-[38vw] outline-none sm:max-w-[320px]">
          <span className="block truncate font-medium">{audience.name}</span>
          {audience.description ? <span className="mt-0.5 block truncate text-[12.5px] text-muted-foreground">{audience.description}</span> : null}
        </Link>
      ),
    },
    { key: 'subscribed', header: 'Subscribed', className: 'tabular-nums', cell: (audience) => formatCount(audience.subscribed_count) },
    { key: 'pending', header: 'Pending', className: 'hidden md:table-cell tabular-nums', cell: (audience) => formatCount(audience.pending_count) },
    {
      key: 'rate',
      header: 'Confirmation rate',
      className: 'hidden md:table-cell tabular-nums',
      cell: (audience) => (
        <Tooltip>
          <TooltipTrigger className="underline decoration-dotted underline-offset-4">{formatRate(audience.confirmation_rate)}</TooltipTrigger>
          <TooltipContent>{CONFIRMATION_RATE_TOOLTIP}</TooltipContent>
        </Tooltip>
      ),
    },
    { key: 'campaign', header: 'Last campaign', className: 'hidden lg:table-cell text-muted-foreground', cell: (audience) => audience.last_campaign?.name ?? '—' },
    {
      key: 'actions',
      header: <span className="sr-only">Actions</span>,
      className: 'w-12 text-right',
      cell: (audience) => <AudienceMenu audience={audience} actions={actions} />,
    },
  ];
}
