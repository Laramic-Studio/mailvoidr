import { PillButton } from '@/components/avara/PillButton';
import { PillLink } from '@/components/avara/PillLink';
import { TRAY, WELL } from '@/components/avara/styles';
import type { PlanPicker } from '@/hooks/usePlanPicker';
import { formatDay, formatMoney, planAction } from '@/lib/billing-change';
import { billingPriceIsCustom, billingPriceIsFree, formatBillingPrice, formatVolumeLabel } from '@/lib/billing-display';
import { cn } from '@/lib/utils';
import { VolumeStepSlider } from './VolumeStepSlider';

/** Says what buying the chosen volume does, and whether it can be bought. */
function volumeAction({ quote, quotedPlan, context, volume, currency }: PlanPicker): { label: string; canBuy: boolean } {
  if (!quote || !quotedPlan) return { label: 'Continue', canBuy: false };
  if (billingPriceIsFree(quote.price)) return { label: 'Included in Free', canBuy: false };
  const { subscription } = context;
  const { kind, upgrade } = planAction({ ...quotedPlan, price: quote.price }, context);
  const sameVolume = quotedPlan.slug === context.currentSlug && subscription?.monthly_volume === volume;
  if (sameVolume && !subscription?.needs_renewal && (kind === 'same' || kind === 'new')) return { label: 'Your current volume', canBuy: false };
  if (sameVolume && subscription?.needs_renewal) return { label: `Renew ${formatVolumeLabel(volume)} emails`, canBuy: true };
  if (upgrade) return { label: `Upgrade for ${formatMoney(upgrade.today, currency)} today`, canBuy: true };
  if (kind === 'downgrade') return { label: `Switch on ${formatDay(subscription?.current_period_end) ?? 'your end date'}`, canBuy: true };
  return { label: `Get ${formatVolumeLabel(volume)} emails`, canBuy: true };
}

/** For a volume between the plans: slide to it, see the price, buy it. */
export function VolumePanel({ picker }: { picker: PlanPicker }) {
  const { quote, quotedPlan, volume, annual, query, leaving } = picker;
  const { label, canBuy } = volumeAction(picker);
  const custom = quote !== null && billingPriceIsCustom(quote.price);
  const priced = quote !== null && !custom && !billingPriceIsFree(quote.price);

  return (
    <section aria-label="Choose your own volume" className={cn(TRAY, 'grid gap-x-10 gap-y-8 p-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-center')}>
      <div className="min-w-0">
        <h2 className="text-[15px] font-medium tracking-tight">Need a volume in between?</h2>
        <p className="mt-0.5 text-[13px] text-muted-foreground">Slide to how many emails you send a month.</p>
        <VolumeStepSlider className="mt-7" stepIndex={picker.stepIndex} onStepChange={picker.setStep} data-testid="billing-volume-slider" />
      </div>
      <div className={cn('rounded-[1.25rem] p-5', WELL)}>
        <p className="text-[13px] text-muted-foreground">{formatVolumeLabel(volume)} emails a month{quotedPlan && !custom ? `, on ${quotedPlan.name}` : ''}</p>
        <p aria-live="polite" className={cn('mt-2 text-[26px] font-medium leading-none tabular-nums tracking-tight transition-opacity', query.isPlaceholderData && 'opacity-40')}>
          {quote ? formatBillingPrice(quote.price, annual) : '—'}
          {priced && <span className="ml-1 text-[13px] font-normal tracking-normal text-muted-foreground">a {annual ? 'year' : 'month'}</span>}
        </p>
        <div className="mt-5 grid">
          {custom ? (
            <PillLink to="/contact">Talk to us</PillLink>
          ) : (
            <PillButton
              primary
              busy={leaving === 'volume'}
              disabled={!canBuy || !picker.ready || !quotedPlan}
              onClick={() => quotedPlan && void picker.buy(quotedPlan, volume, 'volume')}
              data-testid="billing-subscribe"
            >
              {label}
            </PillButton>
          )}
        </div>
      </div>
    </section>
  );
}
