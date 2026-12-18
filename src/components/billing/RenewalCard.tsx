import { Switch } from '@/components/ui/switch';
import { useBillingMutations } from '@/hooks/useBilling';
import { toastError, toastSuccess } from '@/lib/toast';
import type { BillingContextResponse, BillingSubscription } from '@/types';
import { CreditCard, Loader2 } from 'lucide-react';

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
  cardSetupOffer,
}: {
  subscription: BillingSubscription;
  autoRenewEnabled: boolean;
  cardSetupOffer?: BillingContextResponse['card_setup'];
}) {
  const { autoRenew, cardSetup } = useBillingMutations();

  async function handleAddCard() {
    try {
      const result = await cardSetup.mutateAsync();
      window.location.href = result.checkout_url;
    } catch (error) {
      toastError(error, 'Could not open the card page.');
    }
  }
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
    description = cardSetupOffer
      ? `You paid without a card, so your plan ends on ${endDate} unless you renew. Add a card and we'll renew it for you.`
      : `Pay with a card next time you renew to turn on auto-renew. Bank transfers can't be charged again automatically.`;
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
      {cardSetupOffer && !card && (
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border pt-4">
          <button
            type="button"
            onClick={handleAddCard}
            disabled={cardSetup.isPending}
            data-testid="billing-add-card"
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-4 text-[13px] font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {cardSetup.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CreditCard className="h-3.5 w-3.5" />}
            Add a card for automatic renewal
          </button>
          <p className="max-w-md text-[12px] text-muted-foreground">
            Paystack charges {cardSetupOffer.formatted} to check the card, and we refund it straight away. Some banks take a few days to show the refund.
          </p>
        </div>
      )}
      {subscription.last_renewal_error && (
        <p className="mt-3 text-[12.5px] text-destructive">
          Last renewal attempt failed: {subscription.last_renewal_error}
        </p>
      )}
    </div>
  );
}
