import { CreditCard } from 'lucide-react';
import { Panel } from '@/components/avara/Panel';
import { PillButton } from '@/components/avara/PillButton';
import { Switch } from '@/components/ui/switch';
import { useBillingMutations } from '@/hooks/useBilling';
import { formatDay } from '@/lib/billing-change';
import { renewalText, savedCard } from '@/lib/billing-renewal';
import { report } from '@/lib/report';
import { toastError } from '@/lib/toast';
import type { BillingContextResponse, BillingSubscription } from '@/types';

interface Props {
  subscription: BillingSubscription;
  autoRenewEnabled: boolean;
  cardSetupOffer?: BillingContextResponse['card_setup'];
}

/** What happens when the period ends, and the switch to change it. */
export function RenewalCard({ subscription, autoRenewEnabled, cardSetupOffer }: Props) {
  const { autoRenew, cardSetup } = useBillingMutations();
  const isOn = Boolean(subscription.auto_renew);
  const card = savedCard(subscription);
  const canToggle = Boolean(subscription.can_manage_auto_renew) && (isOn || Boolean(subscription.auto_renew_available));

  const addCard = async () => {
    try {
      window.location.href = (await cardSetup.mutateAsync()).checkout_url;
    } catch (error) {
      toastError(error, 'Could not open the card page.');
    }
  };
  const toggle = (enabled: boolean) => void report(() => autoRenew.mutateAsync({ enabled }), 'Auto-renew changed.', 'Could not change auto-renew.');

  return (
    <Panel
      title={autoRenewEnabled ? 'Auto-renew' : 'Renewal'}
      action={autoRenewEnabled && <Switch checked={isOn} disabled={!canToggle || autoRenew.isPending} onCheckedChange={toggle} aria-label="Auto-renew" data-testid="billing-auto-renew" />}
    >
      <div data-testid="billing-renewal-card" className="space-y-3 px-6 pb-6 text-[13.5px] leading-relaxed text-muted-foreground">
        <p>{renewalText(subscription, { autoRenewEnabled, canAddCard: Boolean(cardSetupOffer), endDay: formatDay(subscription.current_period_end) ?? 'the end of this period' })}</p>
        {subscription.last_renewal_error && <p className="text-rose-700 dark:text-rose-400">The last payment failed: {subscription.last_renewal_error}</p>}
        {autoRenewEnabled && card && !isOn && <p>Saved card: {card}</p>}
        {autoRenewEnabled && !subscription.can_manage_auto_renew && <p>Only the workspace owner or the person who pays can change this.</p>}
        {autoRenewEnabled && cardSetupOffer && !card && (
          <>
            <PillButton icon={CreditCard} busy={cardSetup.isPending} disabled={cardSetup.isPending} onClick={() => void addCard()} data-testid="billing-add-card" className="text-foreground">Add a card</PillButton>
            <p className="text-[12.5px]">Paystack charges {cardSetupOffer.formatted} to check the card, and we refund it straight away. Some banks take a few days to show the refund.</p>
          </>
        )}
      </div>
    </Panel>
  );
}
