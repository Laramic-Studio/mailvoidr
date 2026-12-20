import type { StatusTone } from '@/components/StatusBadge';
import type { WebhookDelivery } from '@/types';

interface Result {
  label: string;
  tone: StatusTone;
  /** One sentence on what happened. */
  detail: string;
}

/** "84 ms" or "10 s". */
export function formatDuration(ms: number | null): string {
  if (ms === null) return '—';
  return ms < 1000 ? `${ms} ms` : `${Number((ms / 1000).toFixed(1))} s`;
}

/** Whether a request went out at all. */
export const wasSent = ({ outcome }: Pick<WebhookDelivery, 'outcome'>) => outcome !== 'paused' && outcome !== 'blocked';

/** What happened to a delivery, in words. */
export function deliveryResult({ outcome, status_code }: Pick<WebhookDelivery, 'outcome' | 'status_code'>): Result {
  switch (outcome) {
    case 'delivered':
      return { label: 'Delivered', tone: 'success', detail: `Your app replied with ${status_code}.` };
    case 'rejected':
      return { label: `Error ${status_code}`, tone: 'error', detail: `Your app replied with ${status_code}. Only a reply from 200 to 299 counts as received.` };
    case 'no_reply':
      return { label: 'No reply', tone: 'error', detail: 'We could not reach your app, or it took longer than 10 seconds to reply.' };
    case 'paused':
      return { label: 'Not sent', tone: 'neutral', detail: 'The endpoint was paused, so nothing was sent.' };
    case 'blocked':
      return { label: 'Blocked', tone: 'error', detail: 'The URL leads to a private network, so nothing was sent. Change it to a public address.' };
    default:
      return { label: 'Sending', tone: 'warn', detail: 'On its way to your app.' };
  }
}

/** Whether it is over and your app did not get it. */
export const isMissed = ({ outcome }: Pick<WebhookDelivery, 'outcome'>) => ['rejected', 'no_reply', 'paused', 'blocked'].includes(outcome);
