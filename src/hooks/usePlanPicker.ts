import { useEffect, useState } from 'react';
import { DEFAULT_VOLUME_STEP_INDEX, VOLUME_STEPS } from '@/content/marketing/pricing';
import { useBilling, useBillingMutations } from '@/hooks/useBilling';
import { usePlans } from '@/hooks/usePlans';
import { hasExpired, type BuyContext } from '@/lib/billing-change';
import { clearBillingIntent, readBillingIntent } from '@/lib/billing-intent';
import { toastError, toastSuccess } from '@/lib/toast';
import type { BillingPlan, PricingCurrency } from '@/types';

/** The volume and period chosen on the pricing page, from the link or kept through signup. */
function arrival() {
  const params = new URLSearchParams(window.location.search);
  const fromLink = Number(params.get('volume'));
  const intent = readBillingIntent();
  return {
    volume: Number.isFinite(fromLink) && fromLink > 0 ? fromLink : (intent?.volume ?? null),
    annual: params.get('annual') === '1' || Boolean(intent?.annual),
  };
}

function closestStep(volume: number | null | undefined): number {
  if (!volume) return DEFAULT_VOLUME_STEP_INDEX;
  return VOLUME_STEPS.reduce((best, step, index) => (Math.abs(step - volume) < Math.abs(VOLUME_STEPS[best] - volume) ? index : best), 0);
}

/** The plans on sale, how the person wants to pay, and starting the payment. */
export function usePlanPicker() {
  const { data: billing } = useBilling();
  const { checkout } = useBillingMutations();
  const [from] = useState(arrival);
  const [pickedStep, setStep] = useState(from.volume ? closestStep(from.volume) : null);
  const [pickedAnnual, setAnnual] = useState<boolean | null>(from.annual || null);
  const [pickedCurrency, setCurrency] = useState<PricingCurrency>('NGN');
  const [leaving, setLeaving] = useState<string | null>(null);

  useEffect(() => clearBillingIntent(), []);

  const subscription = billing?.subscription ?? null;
  const annual = pickedAnnual ?? Boolean(subscription?.annual);
  const stepIndex = pickedStep ?? closestStep(subscription?.monthly_volume);
  // A running plan can only be switched in the currency it is billed in.
  const locked = subscription?.is_active && subscription.monthly_price_minor ? (subscription.currency as PricingCurrency) : null;
  const currencies = (billing?.payment_options ?? []).map((option) => option.currency);
  const currency = locked ?? (currencies.length === 0 || currencies.includes(pickedCurrency) ? pickedCurrency : currencies[0]);

  const query = usePlans(currency, VOLUME_STEPS[stepIndex], { keepPrevious: true });
  const plans = query.data?.plans ?? [];
  const currentSlug = hasExpired(subscription) ? 'free' : (billing?.plan?.slug ?? 'free');
  const context: BuyContext = { subscription, currentSlug, annual, currency };

  /** `key` names the button pressed, so only that one shows it is busy. */
  async function buy(plan: BillingPlan, volume: number, key: string) {
    setLeaving(key);
    try {
      const result = await checkout.mutateAsync({ plan_id: plan.id, volume, currency, annual });
      if ('checkout_url' in result) {
        window.location.href = result.checkout_url;
        return;
      }
      toastSuccess(result.message);
    } catch (error) {
      toastError(error, 'Could not start checkout.');
    }
    setLeaving(null);
  }

  return {
    query,
    context,
    plans,
    quote: query.data?.quote ?? null,
    quotedPlan: plans.find((plan) => plan.quoted) ?? null,
    volume: VOLUME_STEPS[stepIndex],
    stepIndex,
    setStep,
    annual,
    setAnnual,
    currency,
    currencies: locked ? [] : currencies,
    setCurrency,
    /** The plan to point at: the one they came for, else the popular one. */
    suggestedSlug: (from.volume && plans.find((plan) => plan.included_emails === from.volume)?.slug) || plans.find((plan) => plan.popular)?.slug,
    /** Paying is possible now: allowed, sending is on, and the prices shown are the ones charged. */
    ready: billing?.can_manage_billing !== false && Boolean(billing?.live_sending_enabled) && !query.isPlaceholderData && !leaving,
    leaving,
    buy,
  };
}

export type PlanPicker = ReturnType<typeof usePlanPicker>;
