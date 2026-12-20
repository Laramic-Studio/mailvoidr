import { StatusPill as Pill } from '@/components/avara/StatusPill';
import { newsletterTone, statusLabel } from '@/lib/newsletter/status';

/** A status of a campaign, subscriber, recipient or form. */
export function StatusPill({ status }: { status: string }) {
  return <Pill status={status} label={statusLabel(status)} tone={newsletterTone(status)} />;
}
