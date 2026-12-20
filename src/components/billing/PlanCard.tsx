import { Check } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { TRAY } from '@/components/avara/styles';
import { PRICING_TIERS } from '@/content/marketing/pricing';
import type { PlanPicker } from '@/hooks/usePlanPicker';
import { formatMoney, planAction } from '@/lib/billing-change';
import { formatBillingPrice, formatVolumeLabel } from '@/lib/billing-display';
import { cn } from '@/lib/utils';
import type { BillingPlan } from '@/types';

/** One plan with its price and a button to buy it. */
export function PlanCard({ plan, picker }: { plan: BillingPlan; picker: PlanPicker }) {
  const { context, annual, currency, ready, leaving } = picker;
  const tier = PRICING_TIERS.find((item) => item.slug === plan.slug);
  const included = plan.included_emails ?? tier?.includedEmails ?? 0;
  const { label, canBuy, kind, upgrade } = planAction(plan, context);
  const isCurrent = plan.slug === context.currentSlug;
  const suggested = !isCurrent && plan.slug === picker.suggestedSlug;
  const key = `plan-${plan.slug}`;

  return (
    <article data-testid={key} className={cn(TRAY, 'flex flex-col p-6', suggested && 'ring-2 ring-primary dark:ring-primary')}>
      <div className="flex h-5 items-center justify-between gap-2">
        <h3 className="text-[15px] font-medium tracking-tight">{plan.name}</h3>
        {(isCurrent || plan.popular) && <span className={cn('text-[12.5px]', isCurrent ? 'text-muted-foreground' : 'text-emerald-700 dark:text-primary')}>{isCurrent ? 'Your plan' : 'Popular'}</span>}
      </div>
      <p className="mt-4 text-[30px] font-medium leading-none tabular-nums tracking-tight">
        {formatBillingPrice(plan.price, annual)}
        <span className="ml-1 text-[13px] font-normal tracking-normal text-muted-foreground">a {annual ? 'year' : 'month'}</span>
      </p>
      <p className="mt-2.5 text-[13.5px]">{formatVolumeLabel(included)} emails a month</p>
      <ul className="mb-6 mt-5 flex-1 space-y-2.5 border-t border-foreground/[0.06] pt-5 text-[13px] text-muted-foreground">
        {(tier?.highlights ?? []).map((line) => (
          <li key={line} className="flex items-start gap-2.5">
            <Check aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            {line}
          </li>
        ))}
      </ul>
      {upgrade && upgrade.credit > 0 && (
        <p className="mb-3 text-[12.5px] text-muted-foreground" data-testid={`billing-upgrade-price-${plan.slug}`}>
          {formatMoney(upgrade.today, currency)} today, after {formatMoney(upgrade.credit, currency)} off for days you haven&apos;t used.
        </p>
      )}
      {kind === 'downgrade' && canBuy && <p className="mb-3 text-[12.5px] text-muted-foreground">Nothing to pay now.</p>}
      <PillButton
        primary={canBuy && (suggested || isCurrent)}
        busy={leaving === key}
        disabled={!canBuy || !ready}
        onClick={() => void picker.buy(plan, included, key)}
        data-testid={`billing-plan-cta-${plan.slug}`}
        className="w-full"
      >
        {label}
      </PillButton>
    </article>
  );
}
