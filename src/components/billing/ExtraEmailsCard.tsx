import { useState } from 'react';
import { Panel } from '@/components/avara/Panel';
import { PillButton } from '@/components/avara/PillButton';
import { PillTabs } from '@/components/avara/PillTabs';
import { useBillingMutations } from '@/hooks/useBilling';
import { formatDay, formatMoney } from '@/lib/billing-change';
import { formatVolumeLabel } from '@/lib/billing-display';
import { toastError } from '@/lib/toast';
import type { BillingSubscription, BillingTopupOffer } from '@/types';

const BLOCK_CHOICES = [1, 2, 3, 5, 10];

/** Adds emails to the current period without changing plan. */
export function ExtraEmailsCard({ offer, subscription }: { offer: BillingTopupOffer; subscription: BillingSubscription }) {
  const { topup } = useBillingMutations();
  const choices = BLOCK_CHOICES.filter((count) => count <= offer.max_blocks);
  const [blocks, setBlocks] = useState(choices[0] ?? 1);
  const price = formatMoney((offer.block_price.amount ?? 0) * blocks * 100, offer.block_price.currency);

  const buy = async () => {
    try {
      window.location.href = (await topup.mutateAsync({ blocks })).checkout_url;
    } catch (error) {
      toastError(error, 'Could not start checkout.');
    }
  };

  return (
    <Panel title="Extra emails" description={`Use them by ${formatDay(subscription.current_period_end) ?? 'the end of this period'}.`}>
      <div data-testid="billing-extra-emails" className="flex flex-1 flex-col items-start justify-between gap-5 px-6 pb-6">
        <PillTabs
          label="How many emails to add"
          testId="billing-extra-emails"
          value={String(blocks)}
          onChange={(value) => setBlocks(Number(value))}
          items={choices.map((count) => ({ value: String(count), label: formatVolumeLabel(count * offer.block_size) }))}
        />
        <PillButton primary busy={topup.isPending} disabled={topup.isPending} onClick={() => void buy()} data-testid="billing-extra-emails-buy">
          Add {(blocks * offer.block_size).toLocaleString()} emails for {price}
        </PillButton>
      </div>
    </Panel>
  );
}
