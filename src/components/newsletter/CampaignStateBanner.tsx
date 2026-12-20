import { Notice } from '@/components/avara/Notice';
import { Progress } from '@/components/ui/progress';
import { autoPauseTitle, campaignActions, formatCount, inReviewMessage, sendingEta } from '@/lib/newsletter/format';
import { BannerAction, type BannerHandlers } from './BannerAction';

interface CampaignStateBannerProps extends BannerHandlers {
  status: string;
  autoPauseReason?: string | null;
  bouncePausePercent?: number | null;
  complaintPausePercent?: number | null;
  reviewDetail?: string | null;
  turnaround?: string | null;
  scheduledLabel?: string | null;
  sentCount?: number;
  totalRecipients?: number | null;
  recentSendsPerMinute?: number | null;
  /** Without it the state shows, but not the buttons. */
  readOnly?: boolean;
}

const TONES: Record<string, 'info' | 'good' | 'warn' | 'error'> = { sending: 'good', paused: 'warn', auto_paused: 'error', failed: 'error' };

function Message(props: CampaignStateBannerProps) {
  const { sentCount = 0, totalRecipients } = props;
  switch (props.status) {
    case 'scheduled':
      return <p>Sends {props.scheduledLabel || 'at the scheduled time'}.</p>;
    case 'in_review':
      return <p>{inReviewMessage(props.turnaround, props.reviewDetail)}</p>;
    case 'paused':
      return <p>Paused by you.</p>;
    case 'auto_paused':
      return (
        <>
          <p className="font-medium">{autoPauseTitle(props.autoPauseReason, props)}</p>
          <p className="text-muted-foreground">Our team has been alerted.</p>
        </>
      );
    default: {
      const eta = sendingEta({ sentCount, totalRecipients, recentSendsPerMinute: props.recentSendsPerMinute });
      return (
        <>
          <p className="tabular-nums">
            {formatCount(sentCount)} of {formatCount(totalRecipients)} sent{eta ? ` · ${eta}` : ''}
          </p>
          <Progress className="mt-2.5 h-1.5" value={totalRecipients ? Math.min(100, (sentCount / totalRecipients) * 100) : 0} aria-label="Sending progress" />
        </>
      );
    }
  }
}

/** Where a campaign stands between being written and being sent, and what you can do about it. */
export function CampaignStateBanner(props: CampaignStateBannerProps) {
  const { status, readOnly } = props;
  const actions = campaignActions(status);
  if (actions.length === 0) return null;

  return (
    <Notice
      tone={TONES[status]}
      testId={`campaign-banner-${status}`}
      action={!readOnly && actions.map((action) => <BannerAction key={action} action={action} {...props} />)}
    >
      <Message {...props} />
    </Notice>
  );
}
