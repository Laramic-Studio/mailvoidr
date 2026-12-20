import { StatusPill } from '@/components/avara/StatusPill';
import { TRAY } from '@/components/avara/styles';
import { ANNUAL_MONTHS_CHARGED } from '@/content/marketing/pricing';
import { formatDay, formatMoney, hasExpired } from '@/lib/billing-change';
import { cn } from '@/lib/utils';
import type { BillingContextResponse, BillingSubscription } from '@/types';
import { UsageMeter } from './UsageMeter';

function terms(subscription: BillingSubscription | null): string {
  if (!subscription) return 'Free for as long as you like.';
  const day = formatDay(subscription.current_period_end);
  if (hasExpired(subscription)) return day ? `Your paid plan ended on ${day}.` : 'Your paid plan has ended.';
  const minor = (subscription.monthly_price_minor ?? 0) * (subscription.annual ? ANNUAL_MONTHS_CHARGED : 1);
  const price = minor > 0 && `${formatMoney(minor, subscription.currency)} a ${subscription.annual ? 'year' : 'month'}`;
  const end = day && `${subscription.auto_renew ? 'Renews' : 'Ends'} ${day}`;
  const extra = subscription.extra_emails ? `${subscription.extra_emails.toLocaleString()} extra emails added` : null;
  return [price, end, extra].filter(Boolean).join(' · ');
}

/** The plan they are on, when it ends, and how much of it is used. */
export function CurrentPlanPanel({ billing }: { billing: BillingContextResponse }) {
  const { subscription, usage, founding_customer_number: founding } = billing;

  return (
    <section aria-label="Your plan" data-testid="billing-current-plan" className={cn(TRAY, 'p-6')}>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div>
          <p className="text-[13px] text-muted-foreground">Your plan</p>
          <h2 className="mt-1 text-[26px] font-medium leading-tight tracking-tight">{billing.plan?.name ?? 'Free'}</h2>
          <p className="mt-1 text-[13.5px] tabular-nums text-muted-foreground">{terms(subscription)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {founding ? <StatusPill status="founding" label={`Founding customer #${founding}`} tone="success" /> : null}
          {subscription && <StatusPill status={hasExpired(subscription) ? 'expired' : subscription.status} />}
        </div>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-foreground/[0.06] pt-6 lg:grid-cols-4">
        <UsageMeter warns label="Emails this month" metric={usage.emails} />
        <UsageMeter label="Domains" metric={usage.domains} />
        <UsageMeter label="Virtual inboxes" metric={usage.virtual_inboxes} />
        <UsageMeter label="Team members" metric={usage.team_members} />
      </div>
    </section>
  );
}
