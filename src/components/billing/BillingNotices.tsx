import { Notice } from '@/components/avara/Notice';
import { PillButton } from '@/components/avara/PillButton';
import { useBillingMutations } from '@/hooks/useBilling';
import { useCreditMutations } from '@/hooks/useCredits';
import { formatVolumeLabel } from '@/lib/billing-display';
import { formatDay, hasExpired } from '@/lib/billing-change';
import { report } from '@/lib/report';
import type { BillingContextResponse } from '@/types';
import { RenewButton } from './RenewButton';
import type { PlanPicker } from '@/hooks/usePlanPicker';

/** What needs doing before anything else on the page, most pressing first. */
export function BillingNotices({ billing, picker }: { billing: BillingContextResponse; picker: PlanPicker }) {
  const { enableSending } = useCreditMutations();
  const { cancelScheduledChange } = useBillingMutations();
  const { subscription } = billing;
  const canManage = billing.can_manage_billing !== false;
  const expired = hasExpired(subscription);
  const change = subscription?.scheduled_change;
  const endDay = formatDay(subscription?.current_period_end);

  return (
    <>
      {!canManage && <Notice testId="billing-view-only">Your role can see billing but not change it. Ask an owner, admin or billing manager.</Notice>}
      {!billing.live_sending_enabled && (
        <Notice
          tone="warn"
          action={
            <PillButton
              primary
              data-testid="billing-enable-sending"
              busy={enableSending.isPending}
              disabled={enableSending.isPending}
              onClick={() => void report(() => enableSending.mutateAsync(), 'Live sending is on.', 'Could not turn on live sending.')}
            >
              Turn on live sending
            </PillButton>
          }
        >
          Turn on live sending before you buy a plan.
        </Notice>
      )}
      {subscription?.needs_renewal && (
        <Notice tone={expired ? 'error' : 'warn'} testId="billing-renewal-due" action={canManage && <RenewButton subscription={subscription} picker={picker} />}>
          {expired
            ? 'Your paid plan has ended. Renew it to get its volume and features back.'
            : `Your plan ends${endDay ? ` on ${endDay}` : ' soon'}. Renew it, or you go back to the Free plan.`}
        </Notice>
      )}
      {change && (
        <Notice
          testId="billing-scheduled-change"
          action={
            canManage && (
              <PillButton
                busy={cancelScheduledChange.isPending}
                disabled={cancelScheduledChange.isPending}
                onClick={() => void report(() => cancelScheduledChange.mutateAsync(), 'Plan change cancelled.', 'Could not cancel the plan change.')}
              >
                Keep {billing.plan?.name ?? 'current plan'}
              </PillButton>
            )
          }
        >
          You move to {change.plan_name} ({formatVolumeLabel(change.monthly_volume)} emails a month) on {formatDay(change.starts_at) ?? 'the day this plan ends'}, for {change.amount}.
        </Notice>
      )}
    </>
  );
}
