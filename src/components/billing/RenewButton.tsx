import { PillButton } from '@/components/avara/PillButton';
import { usePlans } from '@/hooks/usePlans';
import type { PlanPicker } from '@/hooks/usePlanPicker';
import { billingPriceIsCustom, billingPriceIsFree, formatBillingPrice } from '@/lib/billing-display';
import type { BillingSubscription } from '@/types';

/** Buys the same volume again, with its price on the button. Hidden when that volume has no price. */
export function RenewButton({ subscription, picker }: { subscription: BillingSubscription; picker: PlanPicker }) {
  const volume = subscription.monthly_volume ?? picker.volume;
  const { data } = usePlans(picker.currency, volume);
  const plan = data?.plans.find((item) => item.quoted);
  if (!data?.quote || !plan || billingPriceIsFree(data.quote.price) || billingPriceIsCustom(data.quote.price)) return null;

  return (
    <PillButton primary busy={picker.leaving === 'renew'} disabled={!picker.ready} onClick={() => void picker.buy(plan, volume, 'renew')} data-testid="billing-renew">
      Renew for {formatBillingPrice(data.quote.price, picker.annual)}
    </PillButton>
  );
}
