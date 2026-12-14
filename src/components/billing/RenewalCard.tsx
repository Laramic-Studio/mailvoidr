import { Switch } from '@/components/ui/switch';
import { useBillingMutations } from '@/hooks/useBilling';
import { toastError, toastSuccess } from '@/lib/toast';
import type { BillingSubscription } from '@/types';

function formatDate(value: string | null | undefined): string {
  return value ? new Date(value).toLocaleDateString() : 'the end of this period';
}

function cardText(subscription: BillingSubscription): string | null {
  const card = subscription.card;
  if (!card) return null;
  const brand = card.brand ? card.brand.charAt(0).toUpperCase() + card.brand.slice(1) : 'Card';
  return `${brand} ending ${card.last4}${card.expires ? ` · expires ${card.expires}` : ''}`;
}

export function RenewalCard({
  subscription,
  autoRenewEnabled,
}: {
  subscription: BillingSubscription;
  autoRenewEnabled: boolean;
}) {
  const { autoRenew } = useBillingMutations();
  const endDate = formatDate(subscription.current_period_end);
  const card = cardText(subscription);
  const isOn = Boolean(subscription.auto_renew);
  const canToggle = Boolean(subscription.can_manage_auto_renew)
    && (isOn || Boolean(subscription.auto_renew_available));

  async function handleToggle(enabled: boolean) {
    try {
      const result = await autoRenew.mutateAsync({ enabled });
      toastSuccess(result.message);
    } catch (error) {
      toastError(error, 'Could not change auto-renew.');
    }
  }

  if (!autoRenewEnabled) {
    return (
      <div className="border border-border bg-card p-6" data-testid="billing-renewal-card">
        <h3 className="text-base font-medium">Renewal</h3>
        <p className="mt-1 text-[13px] text-muted-foreground">
          Plans renew manually for now. Pay again from this page before {endDate} to keep your plan. We email you 5, 3, and 1 day before it ends.
        </p>
      </div>
    );
  }

  let description: string;
  if (isOn) {
    description = `We'll charge ${card ?? 'your saved card'}${subscription.renewal_amount ? ` ${subscription.renewal_amount}` : ''} about a day before ${endDate}.`;
  } else if (subscription.auto_renew_available) {
    description = `Off. Your plan ends on ${endDate} unless you renew.`;
  } else {
    description = `Pay with a card next time you renew to turn on auto-renew. Bank transfers can't be charged again automatically.`;
  }

  return (
    <div className="border border-border bg-card p-6" data-testid="billing-renewal-card">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-base font-medium">Auto-renew</h3>
          <p className="mt-1 text-[13px] text-muted-foreground">{description}</p>
          {card && !isOn && (
            <p className="mt-1 text-[12px] text-muted-foreground">Saved card: {card}</p>
          )}
          {!subscription.can_manage_auto_renew && (
            <p className="mt-1 text-[12px] text-muted-foreground">
              Only the workspace owner or the person who pays can change this.
            </p>
          )}
        </div>
        <Switch
          checked={isOn}
          disabled={!canToggle || autoRenew.isPending}
          onCheckedChange={handleToggle}
          aria-label="Auto-renew"
          data-testid="billing-auto-renew"
        />
      </div>
      {subscription.last_renewal_error && (
        <p className="mt-3 text-[12.5px] text-destructive">
          Last renewal attempt failed: {subscription.last_renewal_error}
        </p>
      )}
    </div>
  );
}
