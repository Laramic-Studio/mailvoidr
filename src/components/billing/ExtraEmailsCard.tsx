import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useBillingMutations } from '@/hooks/useBilling';
import { formatVolumeLabel } from '@/lib/billing-display';
import { toastError } from '@/lib/toast';
import type { BillingSubscription, BillingTopupOffer } from '@/types';

const BLOCK_CHOICES = [1, 2, 3, 5, 10];

function formatMoney(currency: string, amount: number): string {
  return currency === 'NGN'
    ? `₦${amount.toLocaleString()}`
    : `$${amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
}

export function ExtraEmailsCard({
  offer,
  subscription,
}: {
  offer: BillingTopupOffer;
  subscription: BillingSubscription;
}) {
  const { topup } = useBillingMutations();
  const choices = BLOCK_CHOICES.filter((blocks) => blocks <= offer.max_blocks);
  const [blocks, setBlocks] = useState(choices[0] ?? 1);
  const emails = blocks * offer.block_size;
  const unitPrice = offer.block_price.amount ?? 0;
  const endDate = subscription.current_period_end
    ? new Date(subscription.current_period_end).toLocaleDateString()
    : 'the end of this period';

  async function handleBuy() {
    try {
      const result = await topup.mutateAsync({ blocks });
      window.location.href = result.checkout_url;
    } catch (error) {
      toastError(error, 'Could not start checkout.');
    }
  }

  return (
    <div className="border border-border bg-card p-6" data-testid="billing-extra-emails">
      <h3 className="text-base font-medium">Extra emails</h3>
      <p className="mt-1 text-[13px] text-muted-foreground">
        Running low? Add emails on top of your plan volume. They last until {endDate}.
        {' '}{formatMoney(offer.block_price.currency, unitPrice)} per {formatVolumeLabel(offer.block_size)}.
      </p>
      {(subscription.extra_emails ?? 0) > 0 && (
        <p className="mt-1 text-[12px] text-muted-foreground">
          Added this period: {(subscription.extra_emails ?? 0).toLocaleString()} emails
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {choices.map((choice) => (
          <button
            key={choice}
            type="button"
            onClick={() => setBlocks(choice)}
            data-testid={`billing-extra-emails-${choice}`}
            className={`rounded-md border px-3 py-1.5 text-[13px] transition-colors ${
              blocks === choice
                ? 'border-primary bg-primary/5'
                : 'border-border bg-background hover:bg-accent'
            }`}
          >
            +{formatVolumeLabel(choice * offer.block_size)}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={handleBuy}
        disabled={topup.isPending}
        data-testid="billing-extra-emails-buy"
        className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-[13px] font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
      >
        {topup.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        Buy {emails.toLocaleString()} emails · {formatMoney(offer.block_price.currency, unitPrice * blocks)}
      </button>
    </div>
  );
}
