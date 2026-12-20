import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Check, Loader2 } from 'lucide-react';
import { ExtraEmailsCard } from '@/components/billing/ExtraEmailsCard';
import { RenewalCard } from '@/components/billing/RenewalCard';
import { FoundingCelebration } from '@/components/billing/FoundingCelebration';
import { VolumeStepSlider } from '@/components/billing/VolumeStepSlider';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { PageHeader } from '@/components/PageHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { useBilling, useBillingMutations } from '@/hooks/useBilling';
import { useCreditMutations } from '@/hooks/useCredits';
import { usePlans } from '@/hooks/usePlans';
import { clearBillingIntent, readBillingIntent } from '@/lib/billing-intent';
import {
  billingPriceIsCustom,
  billingPriceIsFree,
  formatBillingPrice,
  formatVolumeLabel,
} from '@/lib/billing-display';
import type { BillingPlan, PricingCurrency } from '@/types';
import {
  ANNUAL_MONTHS_CHARGED,
  DEFAULT_VOLUME_STEP_INDEX,
  PRICING_COMPARE,
  PRICING_TIERS,
  VOLUME_STEPS,
} from '@/content/marketing/pricing';
import { toastError, toastSuccess } from '@/lib/toast';
import { cn } from '@/lib/utils';

const TIER_BY_SLUG = Object.fromEntries(PRICING_TIERS.map((tier) => [tier.slug, tier]));

function closestStepIndex(volume: number | null | undefined): number {
  if (!volume) return DEFAULT_VOLUME_STEP_INDEX;
  return VOLUME_STEPS.reduce(
    (best, step, index) => (Math.abs(step - volume) < Math.abs(VOLUME_STEPS[best] - volume) ? index : best),
    0,
  );
}

/** Volume the user arrived with, from the marketing pricing page (?volume= or session intent). */
function arrivalVolume(searchParams: URLSearchParams): number | null {
  const fromUrl = Number(searchParams.get('volume'));
  if (Number.isFinite(fromUrl) && fromUrl > 0) return fromUrl;
  return readBillingIntent()?.volume ?? null;
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
  testId,
}: {
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (value: T) => void;
  testId?: string;
}) {
  return (
    <div className="inline-flex rounded-md border border-border bg-muted/50 p-0.5" data-testid={testId}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={cn(
            'rounded px-3 py-1 text-[12.5px] transition-colors',
            value === option.value
              ? 'bg-background font-medium text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export default function Billing() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [annual, setAnnual] = useState(
    () => searchParams.get('annual') === '1' || Boolean(readBillingIntent()?.annual),
  );
  const [currency, setCurrency] = useState<PricingCurrency>('NGN');
  const [targetVolume] = useState(() => arrivalVolume(searchParams));
  const [stepIndex, setStepIndex] = useState(() => closestStepIndex(targetVolume));
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [celebrate, setCelebrate] = useState<{ number: number; of: number; plan: string } | null>(() => {
    // Dev only: /dashboard/billing?celebrate=3 previews the founding-customer celebration.
    const preview = Number(searchParams.get('celebrate'));
    return import.meta.env.DEV && preview > 0 ? { number: preview, of: 10, plan: 'Starter' } : null;
  });
  const confirmedRef = useRef<string | null>(null);
  const hydratedRef = useRef(Boolean(targetVolume));

  const { data: billing, isLoading: billingLoading } = useBilling();
  const { enableSending } = useCreditMutations();
  const { checkout, confirmCheckout, cancelScheduledChange } = useBillingMutations();

  const volume = VOLUME_STEPS[stepIndex];
  const { data: plansData, isLoading: plansLoading } = usePlans(currency, volume);
  const plans = useMemo(() => plansData?.plans ?? [], [plansData?.plans]);
  const quote = plansData?.quote;
  const quotedPlan = useMemo(() => plans.find((plan) => plan.quoted) ?? null, [plans]);

  const liveSendingEnabled = billing?.live_sending_enabled ?? false;
  const canManage = billing?.can_manage_billing !== false;
  const currentPlan = billing?.plan;
  const subscription = billing?.subscription;
  const needsRenewal = subscription?.needs_renewal ?? false;
  const subscriptionExpired = Boolean(subscription && subscription.is_active === false);
  const currentSlug = subscriptionExpired ? 'free' : currentPlan?.slug ?? 'free';
  const paymentOptions = useMemo(() => billing?.payment_options ?? [], [billing?.payment_options]);

  // Plan the user came in for from the pricing page, highlighted below.
  const targetSlug = useMemo(() => {
    if (!targetVolume || plans.length === 0) return null;
    const match = plans.find((plan) => plan.included_emails === targetVolume);
    return match?.slug ?? null;
  }, [plans, targetVolume]);

  useEffect(() => {
    if (targetVolume) clearBillingIntent();
  }, [targetVolume]);

  useEffect(() => {
    if (hydratedRef.current) return;
    if (subscription?.monthly_volume) {
      setStepIndex(closestStepIndex(subscription.monthly_volume));
      hydratedRef.current = true;
    }
  }, [subscription?.monthly_volume]);

  // A running plan can only be switched in the currency it is billed in.
  const subscriptionCurrency = subscription?.is_active ? subscription.currency : null;
  useEffect(() => {
    if (subscriptionCurrency === 'NGN' || subscriptionCurrency === 'USD') setCurrency(subscriptionCurrency);
  }, [subscriptionCurrency]);

  useEffect(() => {
    if (paymentOptions.length > 0 && !paymentOptions.some((o) => o.currency === currency)) {
      setCurrency(paymentOptions[0].currency);
    }
  }, [paymentOptions, currency]);

  useEffect(() => {
    const checkoutState = searchParams.get('checkout');
    const reference = searchParams.get('reference') ?? searchParams.get('trxref');

    if (checkoutState === 'cancelled') {
      toastError('Checkout cancelled.');
      setSearchParams({}, { replace: true });
      return;
    }

    if (checkoutState === 'paystack' && reference && confirmedRef.current !== reference) {
      confirmedRef.current = reference;
      confirmCheckout
        .mutateAsync({ reference })
        .then((result) => {
          const founding = result.founding_customer;
          const seenKey = `mv_founding_celebrated_${result.subscription?.id ?? ''}`;
          if (founding?.first_payment && !localStorage.getItem(seenKey)) {
            localStorage.setItem(seenKey, '1');
            const planName = plansData?.plans.find((p) => p.slug === result.plan_slug)?.name ?? '';
            setCelebrate({ number: founding.number, of: founding.of, plan: planName });
          } else {
            toastSuccess(result.message);
          }
          setSearchParams({}, { replace: true });
        })
        .catch((error) => {
          toastError(error, 'Could not confirm Paystack payment.');
          setSearchParams({}, { replace: true });
        });
    }
  }, [searchParams, setSearchParams, confirmCheckout, plansData?.plans]);

  async function handleEnableSending() {
    try {
      const result = await enableSending.mutateAsync();
      toastSuccess(result.message);
    } catch (error) {
      toastError(error, 'Could not enable live sending.');
    }
  }

  async function startCheckout(plan: BillingPlan, checkoutVolume: number, key: string) {
    if (billingPriceIsCustom(plan.price) || billingPriceIsFree(plan.price)) return;
    setPendingKey(key);
    try {
      const result = await checkout.mutateAsync({
        plan_id: plan.id,
        volume: checkoutVolume,
        currency,
        annual,
      });
      if ('scheduled' in result) {
        toastSuccess(result.message);
        setPendingKey(null);
        return;
      }
      window.location.href = result.checkout_url;
    } catch (error) {
      toastError(error, 'Could not start checkout.');
      setPendingKey(null);
    }
  }

  async function handleKeepPlan() {
    try {
      const result = await cancelScheduledChange.mutateAsync();
      toastSuccess(result.message);
    } catch (error) {
      toastError(error, 'Could not cancel the plan change.');
    }
  }

  // Switching from a running paid plan: upgrades get credit for unused days, downgrades wait.
  const creditMinor = subscription?.change_credit_minor ?? null;
  const running = creditMinor !== null && !subscriptionExpired;
  const scheduled = subscription?.scheduled_change ?? null;
  const periodEndLabel = subscription?.current_period_end
    ? new Date(subscription.current_period_end).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    : 'the end of this period';
  const monthsCharged = annual ? ANNUAL_MONTHS_CHARGED : 1;

  function money(minor: number): string {
    const major = minor / 100;
    return currency === 'NGN'
      ? `₦${Math.round(major).toLocaleString()}`
      : `$${major.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
  }

  function changeKind(monthlyMinor: number | null | undefined): 'new' | 'upgrade' | 'downgrade' | 'same' {
    if (!running || !monthlyMinor || !subscription) return 'new';
    const current = subscription.monthly_price_minor ?? 0;
    if (monthlyMinor > current) return 'upgrade';
    if (monthlyMinor < current) return 'downgrade';
    if (annual !== Boolean(subscription.annual)) return annual ? 'upgrade' : 'downgrade';
    return 'same';
  }

  /** What an upgrade costs today, after the credit (mirrors PlanChangeService::upgradeCharge). */
  function upgradeToday(monthlyMinor: number): { today: number; credit: number } {
    const period = monthlyMinor * monthsCharged;
    const minimum = currency === 'NGN' ? 5_000 : 100;
    const credit = Math.min(creditMinor ?? 0, Math.max(0, period - minimum));
    return { today: period - credit, credit };
  }

  const isLoading = billingLoading || plansLoading;
  const isRenewalCase = needsRenewal || subscriptionExpired;

  function planButtonLabel(plan: BillingPlan): string {
    if (billingPriceIsCustom(plan.price)) return 'Talk to us';
    const kind = changeKind(plan.price.amount_minor);
    if (plan.slug === currentSlug && (!running || kind === 'same')) return isRenewalCase ? 'Renew plan' : 'Current plan';
    if (billingPriceIsFree(plan.price)) return 'Free';
    if (scheduled?.plan_slug === plan.slug) return `Starts ${periodEndLabel}`;
    if (kind === 'upgrade') return `Upgrade to ${plan.name}`;
    if (kind === 'downgrade') return `Switch on ${periodEndLabel}`;
    return currentSlug === 'free' ? `Get ${plan.name}` : `Switch to ${plan.name}`;
  }

  const quotedIsCurrent = quotedPlan?.slug === currentSlug && subscription?.monthly_volume === volume && !isRenewalCase
    && (!running || changeKind(quote?.price?.amount_minor) === 'same');
  const quoteKind = changeKind(quote?.price?.amount_minor);
  const quoteUpgrade = quoteKind === 'upgrade' && quote?.price?.amount_minor ? upgradeToday(quote.price.amount_minor) : null;

  return (
    <DashboardLayout>
      {celebrate && (
        <FoundingCelebration
          number={celebrate.number}
          of={celebrate.of}
          planName={celebrate.plan}
          onClose={() => setCelebrate(null)}
        />
      )}
      <PageHeader
        eyebrow="Account"
        title="Billing"
        description="Pick a plan and pay right here. Your usage is in the sidebar."
      />

      <div className="space-y-6">
        {!canManage && (
          <p className="rounded-lg border border-border bg-card px-5 py-4 text-[13px]" role="status" data-testid="billing-view-only">
            Your role can see billing but not change it. Ask an owner, admin or billing manager.
          </p>
        )}
        {needsRenewal && (
          <div
            className={cn(
              'rounded-lg border p-5',
              subscriptionExpired ? 'border-destructive/40 bg-destructive/5' : 'border-amber-500/40 bg-amber-500/5',
            )}
          >
            <h3 className="text-sm font-medium">{subscriptionExpired ? 'Subscription expired' : 'Renewal due soon'}</h3>
            <p className="mt-1 text-[13px] text-muted-foreground">
              {subscriptionExpired
                ? 'Your paid plan has ended. Renew below to restore your volume and features.'
                : `Your plan ends on ${
                    subscription?.current_period_end
                      ? new Date(subscription.current_period_end).toLocaleDateString()
                      : 'soon'
                  }. Renew now to avoid dropping back to the free tier.`}
            </p>
          </div>
        )}

        {!liveSendingEnabled && !billingLoading && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-dashed border-border bg-card p-5">
            <div>
              <h3 className="text-sm font-medium">Enable live sending first</h3>
              <p className="mt-1 text-[13px] text-muted-foreground">Turn on outbound sending before you subscribe to a paid plan.</p>
            </div>
            <button
              type="button"
              data-testid="billing-enable-sending"
              disabled={enableSending.isPending}
              onClick={handleEnableSending}
              className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-[13px] font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              {enableSending.isPending ? 'Enabling…' : 'Enable live sending'}
            </button>
          </div>
        )}

        {/* Current plan */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-card px-5 py-4">
          <div className="flex items-center gap-3">
            <div>
              <p className="text-[12px] text-muted-foreground">Current plan</p>
              <p className="text-lg font-medium tracking-tight">{billingLoading ? '…' : currentPlan?.name ?? 'Free'}</p>
            </div>
            {subscription && <StatusBadge status={subscription.is_active === false ? 'expired' : subscription.status} />}
            {billing?.founding_customer_number ? (
              <span
                className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[11.5px] font-medium text-primary"
                title="One of MailVoidr's first paying customers"
              >
                Founding customer #{billing.founding_customer_number}
              </span>
            ) : null}
          </div>
          {subscription && (
            <div className="flex flex-wrap gap-x-8 gap-y-2 text-[13px]">
              <Fact
                k="Volume"
                v={
                  (subscription.extra_emails ?? 0) > 0
                    ? `${formatVolumeLabel(subscription.monthly_volume ?? 0)} + ${formatVolumeLabel(subscription.extra_emails ?? 0)}`
                    : formatVolumeLabel(subscription.monthly_volume ?? 0)
                }
              />
              <Fact
                k={subscriptionExpired ? 'Expired' : subscription.auto_renew ? 'Renews' : 'Ends'}
                v={subscription.current_period_end ? new Date(subscription.current_period_end).toLocaleDateString() : '—'}
              />
            </div>
          )}
        </div>

        {scheduled && (
          <div
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/30 bg-primary/5 px-5 py-4"
            data-testid="billing-scheduled-change"
          >
            <p className="text-[13px]">
              You're moving to <span className="font-medium">{scheduled.plan_name}</span> ({formatVolumeLabel(scheduled.monthly_volume)} emails) on{' '}
              {periodEndLabel}, when this plan ends. You'll be charged {scheduled.amount} then.
            </p>
            <button
              type="button"
              onClick={handleKeepPlan}
              disabled={!canManage || cancelScheduledChange.isPending}
              className="inline-flex h-8 items-center rounded-md border border-border bg-background px-3 text-[12.5px] font-medium hover:bg-accent disabled:opacity-50"
            >
              Keep {currentPlan?.name ?? 'current plan'}
            </button>
          </div>
        )}

        {/* Plans */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-base font-medium">Plans</h2>
              <p className="mt-0.5 text-[13px] text-muted-foreground">
                Prices in {currency === 'NGN' ? 'Naira' : 'US dollars'}, {annual ? 'billed yearly' : 'billed monthly'}. Paid securely with Paystack.
              </p>
              {billing?.auto_renew_enabled && (
                <p className="mt-1 text-[13px] text-muted-foreground" data-testid="billing-card-notice">
                  Pay by card, bank transfer or any method Paystack offers. If you pay by card, we charge it every {annual ? 'year' : 'month'} so your plan doesn't stop. You can turn this off on this page at any time.
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {paymentOptions.length > 1 && (
                <Segmented
                  testId="billing-currency"
                  value={currency as string}
                  onChange={(v) => setCurrency(v as PricingCurrency)}
                  options={paymentOptions.map((o) => ({ value: o.currency as string, label: o.currency }))}
                />
              )}
              <Segmented
                testId="billing-period"
                value={annual ? 'annual' : 'monthly'}
                onChange={(v) => setAnnual(v === 'annual')}
                options={[
                  { value: 'monthly', label: 'Monthly' },
                  { value: 'annual', label: 'Yearly' },
                ]}
              />
            </div>
          </div>

          <div data-testid="billing-plans" className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {plansLoading && plans.length === 0
              ? Array.from({ length: 7 }).map((_, i) => (
                  <div key={i} className="h-[320px] animate-pulse rounded-lg border border-border bg-card" />
                ))
              : plans.map((plan) => {
                  const tier = TIER_BY_SLUG[plan.slug];
                  const isCustom = billingPriceIsCustom(plan.price);
                  const isFree = billingPriceIsFree(plan.price);
                  const isCurrent = plan.slug === currentSlug;
                  const isTarget = plan.slug === targetSlug;
                  const included = plan.included_emails ?? tier?.includedEmails ?? 0;
                  const key = `plan-${plan.slug}`;
                  const label = planButtonLabel(plan);
                  const kind = changeKind(plan.price.amount_minor);
                  const isScheduled = scheduled?.plan_slug === plan.slug;
                  const canBuy = !isCustom && !isFree && !isScheduled
                    && (!isCurrent || isRenewalCase || (running && kind !== 'same'));
                  const upgrade = kind === 'upgrade' && plan.price.amount_minor ? upgradeToday(plan.price.amount_minor) : null;
                  const emphasise = isTarget || (!targetSlug && plan.popular);

                  return (
                    <div
                      key={plan.slug}
                      data-testid={key}
                      className={cn(
                        'relative flex flex-col rounded-lg border bg-card p-5 transition-colors',
                        isCurrent ? 'border-foreground/30' : emphasise ? 'border-primary/60' : 'border-border hover:border-foreground/20',
                      )}
                    >
                      <div className="flex h-5 items-center justify-between gap-2">
                        <h3 className="text-[15px] font-medium">{plan.name}</h3>
                        {isCurrent ? (
                          <span className="rounded border border-border px-1.5 py-0.5 font-mono text-[10px] leading-none text-muted-foreground">Current</span>
                        ) : plan.popular ? (
                          <span className="rounded border border-primary/30 px-1.5 py-0.5 font-mono text-[10px] leading-none text-primary">Popular</span>
                        ) : null}
                      </div>
                      <p className="mt-1.5 min-h-[2.5rem] text-[12.5px] leading-snug text-muted-foreground">{plan.description}</p>

                      <div className="mt-5 flex items-baseline gap-1">
                        <span className="text-[30px] font-medium leading-none tracking-tight">
                          {isCustom ? 'Custom' : formatBillingPrice(plan.price, annual)}
                        </span>
                        {!isCustom && !isFree && <span className="text-[13px] text-muted-foreground">/{annual ? 'yr' : 'mo'}</span>}
                      </div>
                      <p className="mt-2 font-mono text-[11.5px] text-muted-foreground">{formatVolumeLabel(included)} emails a month</p>
                      {upgrade && upgrade.credit > 0 && (
                        <p className="mt-2 text-[12px] text-primary" data-testid={`billing-upgrade-price-${plan.slug}`}>
                          {money(upgrade.today)} today, after {money(upgrade.credit)} credit for your unused days
                        </p>
                      )}
                      {kind === 'downgrade' && !isScheduled && (
                        <p className="mt-2 text-[12px] text-muted-foreground">Nothing to pay now. Starts {periodEndLabel}.</p>
                      )}

                      <ul className="mt-5 flex-1 space-y-2 border-t border-border pt-4 text-[12.5px] text-muted-foreground">
                        {(tier?.highlights ?? []).map((line) => (
                          <li key={line} className="flex items-start gap-2">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                            {line}
                          </li>
                        ))}
                      </ul>

                      {isCustom ? (
                        <Link
                          to="/contact"
                          className="mt-5 inline-flex h-9 w-full items-center justify-center rounded-md border border-border text-[13px] font-medium hover:bg-accent"
                        >
                          {label}
                        </Link>
                      ) : (
                        <button
                          type="button"
                          data-testid={`billing-plan-cta-${plan.slug}`}
                          disabled={!canBuy || !canManage || !liveSendingEnabled || checkout.isPending}
                          onClick={() => startCheckout(plan, included, key)}
                          className={cn(
                            'mt-5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md text-[13px] font-medium transition-colors',
                            canBuy
                              ? emphasise || isCurrent
                                ? 'bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50'
                                : 'border border-border hover:bg-accent disabled:opacity-50'
                              : 'cursor-default border border-border text-muted-foreground',
                          )}
                        >
                          {pendingKey === key && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                          {label}
                        </button>
                      )}
                    </div>
                  );
                })}
          </div>
          {!liveSendingEnabled && !billingLoading && (
            <p className="mt-3 text-[12.5px] text-muted-foreground">Enable live sending above to unlock checkout.</p>
          )}
        </section>

        {/* Custom volume */}
        <section className="rounded-lg border border-border bg-card p-5 md:p-6">
          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-center">
            <div>
              <h2 className="text-base font-medium">Need a different volume?</h2>
              <p className="mt-0.5 text-[13px] text-muted-foreground">Slide to how many emails you send a month. We'll pick the plan and price.</p>
              <VolumeStepSlider
                className="mt-6"
                stepIndex={stepIndex}
                onStepChange={setStepIndex}
                data-testid="billing-volume-slider"
              />
            </div>
            <div className="rounded-md border border-border bg-background p-4">
              <div className="flex items-baseline justify-between gap-3 text-[13px]">
                <span className="text-muted-foreground">{formatVolumeLabel(volume)} emails / month</span>
                <span className="font-medium text-primary">{isLoading ? '…' : quotedPlan?.name ?? '—'}</span>
              </div>
              <p className="mt-3 text-3xl font-medium tracking-tight">
                {isLoading ? '…' : formatBillingPrice(quote?.price ?? quotedPlan?.price, annual)}
                {!isLoading && quote?.price?.amount ? (
                  <span className="ml-1 text-sm font-normal text-muted-foreground">/{annual ? 'yr' : 'mo'}</span>
                ) : null}
              </p>
              {quotedPlan && billingPriceIsCustom(quotedPlan.price) ? (
                <Link
                  to="/contact"
                  className="mt-4 inline-flex h-9 w-full items-center justify-center rounded-md border border-border text-[13px] font-medium hover:bg-accent"
                >
                  Talk to us
                </Link>
              ) : (
                <button
                  type="button"
                  data-testid="billing-subscribe"
                  disabled={
                    !quotedPlan
                    || isLoading
                    || checkout.isPending
                    || !canManage
                    || !liveSendingEnabled
                    || billingPriceIsFree(quotedPlan.price)
                    || quotedIsCurrent
                  }
                  onClick={() => quotedPlan && startCheckout(quotedPlan, volume, 'custom')}
                  className="mt-4 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-primary text-[13px] font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                >
                  {pendingKey === 'custom' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ArrowUpRight className="h-3.5 w-3.5" />}
                  {quotedPlan && billingPriceIsFree(quotedPlan.price)
                    ? 'Included in Free'
                    : quotedIsCurrent
                      ? 'Your current volume'
                      : quoteKind === 'upgrade' && quoteUpgrade
                        ? `Upgrade · ${money(quoteUpgrade.today)} today`
                        : quoteKind === 'downgrade'
                          ? `Switch on ${periodEndLabel}`
                          : `Check out ${formatVolumeLabel(volume)}`}
                </button>
              )}
            </div>
          </div>
        </section>

        {subscription?.is_active && currentPlan?.slug !== 'free' && (
          <RenewalCard
            subscription={subscription}
            autoRenewEnabled={billing?.auto_renew_enabled ?? false}
            cardSetupOffer={canManage ? billing?.card_setup : null}
          />
        )}

        {canManage && subscription?.is_active && billing?.topup && <ExtraEmailsCard offer={billing.topup} subscription={subscription} />}

        {/* Compare */}
        <section>
          <h2 className="text-base font-medium">Compare plans</h2>
          <p className="mt-0.5 text-[13px] text-muted-foreground">What each plan includes, and its limits.</p>
          <div className="mt-4 overflow-x-auto rounded-lg border border-border bg-card">
            <table className="w-full min-w-[820px] text-[13px]">
              <thead>
                <tr className="border-b border-border">
                  <th className="sticky left-0 z-10 w-[26%] bg-card p-4 text-left text-[12px] font-normal text-muted-foreground">Feature</th>
                  {PRICING_TIERS.map((tier) => (
                    <th
                      key={tier.slug}
                      className={cn('p-4 text-left text-[13.5px] font-medium', tier.slug === currentSlug && 'text-primary')}
                    >
                      {tier.name}
                      {tier.slug === currentSlug && <span className="ml-1.5 text-[11px] font-normal text-muted-foreground">(you)</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PRICING_COMPARE.map((group) => (
                  <Fragment key={group.group}>
                    <tr>
                      <td className="sticky left-0 z-10 bg-card px-4 pb-2 pt-6 text-[13px] font-medium">{group.group}</td>
                      <td colSpan={PRICING_TIERS.length} />
                    </tr>
                    {group.rows.map((row) => (
                      <tr key={row[0]} className="border-b border-border/60 last:border-0 hover:bg-accent/40">
                        {row.map((cell, j) => {
                          const col = PRICING_TIERS[j - 1];
                          return (
                            <td
                              key={`${row[0]}-${j}`}
                              className={cn(
                                'px-4 py-2.5',
                                j === 0 ? 'sticky left-0 z-10 bg-card text-muted-foreground' : 'font-mono text-[12px]',
                                j > 0 && col?.slug === currentSlug && 'bg-primary/[0.05]',
                              )}
                            >
                              {cell === true ? (
                                <Check className="h-4 w-4 text-primary" aria-label="Included" />
                              ) : cell === false ? (
                                <span className="block h-px w-3 bg-muted-foreground/40" aria-label="Not included" />
                              ) : (
                                cell
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}

function Fact({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div>
      <p className="text-[12px] text-muted-foreground">{k}</p>
      <p className="font-mono">{v}</p>
    </div>
  );
}
