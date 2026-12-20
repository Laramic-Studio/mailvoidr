import { Notice } from '@/components/avara/Notice';
import { PillLink } from '@/components/avara/PillLink';
import { subscriberCapNotice } from '@/lib/newsletter/format';

const billing = <PillLink small to="/dashboard/billing">View billing</PillLink>;

/** Shown once the workspace has as many subscribers as its plan allows. */
export function SubscriberCapNotice({ used, limit }: { used?: number | null; limit?: number | null }) {
  const message = subscriberCapNotice(used, limit);
  return message ? <Notice tone="warn" action={billing}>{message}</Notice> : null;
}

export function PlanLimitAlert({ message }: { message: string | null }) {
  return message ? <Notice tone="error" alert action={billing}>{message}</Notice> : null;
}
