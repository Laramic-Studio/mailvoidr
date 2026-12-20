import type { StatusTone } from '@/components/StatusBadge';

/** Colours for subscriber, campaign, subject test and recipient statuses. Anything else is neutral. */
const TONES: Record<string, StatusTone> = {
  pending: 'warn', subscribed: 'success', bounced: 'error', complained: 'error',
  scheduled: 'info', in_review: 'info', sending: 'success', paused: 'warn', auto_paused: 'error', sent: 'success', failed: 'error',
  testing: 'info', waiting: 'info', winner_picked: 'success', winner: 'success', needs_manual_pick: 'warn',
  active: 'success', delivered: 'success',
};

export const newsletterTone = (status: string): StatusTone => TONES[status] ?? 'neutral';

export function statusLabel(status: string): string {
  if (status === 'auto_paused') return 'Auto-paused';
  if (status === 'api') return 'API';
  const words = status.replace(/_/g, ' ').trim();
  if (!words) return status;
  return words.charAt(0).toUpperCase() + words.slice(1);
}
