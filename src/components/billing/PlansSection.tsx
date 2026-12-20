import { PillLink } from '@/components/avara/PillLink';
import { PillTabs } from '@/components/avara/PillTabs';
import { TRAY } from '@/components/avara/styles';
import { QueryErrorState } from '@/components/QueryErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import type { PlanPicker } from '@/hooks/usePlanPicker';
import { billingPriceIsCustom, billingPriceIsFree } from '@/lib/billing-display';
import { cn } from '@/lib/utils';
import type { PricingCurrency } from '@/types';
import { PlanCard } from './PlanCard';

const PERIODS = [{ value: 'monthly', label: 'Monthly' }, { value: 'annual', label: 'Yearly, 2 months free' }];

/** The plans that can be bought, and how to pay for them. */
export function PlansSection({ picker, autoCharge }: { picker: PlanPicker; autoCharge: boolean }) {
  const { query, annual, currency, currencies } = picker;
  const onSale = picker.plans.filter((plan) => !billingPriceIsFree(plan.price) && !billingPriceIsCustom(plan.price));

  return (
    <section aria-label="Plans" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
        <h2 className="text-[19px] font-medium tracking-tight">{picker.context.currentSlug === 'free' ? 'Choose a plan' : 'Change plan'}</h2>
        <div className="flex max-w-full flex-wrap gap-2">
          {currencies.length > 1 && (
            <PillTabs label="Currency" testId="billing-currency" value={currency} onChange={(value) => picker.setCurrency(value as PricingCurrency)} items={currencies.map((code) => ({ value: code, label: code === 'NGN' ? 'Naira' : 'Dollars' }))} />
          )}
          <PillTabs label="How often you pay" testId="billing-period" value={annual ? 'annual' : 'monthly'} onChange={(value) => picker.setAnnual(value === 'annual')} items={PERIODS} />
        </div>
      </div>
      {query.isError ? (
        <QueryErrorState error={query.error} subject="plans" onRetry={() => void query.refetch()} retrying={query.isFetching} framed />
      ) : (
        <div data-testid="billing-plans" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {query.isPending
            ? Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-[332px] rounded-[1.75rem]" />)
            : onSale.map((plan) => <PlanCard key={plan.slug} plan={plan} picker={picker} />)}
          {!query.isPending && (
            <article className={cn(TRAY, 'flex flex-col p-6')}>
              <h3 className="h-5 text-[15px] leading-5 font-medium tracking-tight">Enterprise</h3>
              <p className="mt-4 text-[22px] font-medium leading-tight tracking-tight">Over a million emails a month?</p>
              <p className="mb-6 mt-3 flex-1 text-[13.5px] leading-relaxed text-muted-foreground">Tell us your volume and we&apos;ll work out a price with you.</p>
              <PillLink to="/contact">Talk to us</PillLink>
            </article>
          )}
        </div>
      )}
      <p className="text-[13px] leading-relaxed text-muted-foreground" data-testid="billing-card-notice">
        You pay through Paystack, by card, bank transfer or any other method it offers.
        {autoCharge && ` If you pay by card, we charge it every ${annual ? 'year' : 'month'} so your plan doesn't stop. You can turn that off on this page at any time.`}
      </p>
    </section>
  );
}
