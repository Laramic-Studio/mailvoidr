import { ANNUAL_MONTHS_CHARGED } from '@/content/marketing/pricing';
import type { BillingPlan, BillingSubscription, PricingCurrency } from '@/types';

/** Who is buying, and how they chose to pay. */
export interface BuyContext {
  subscription: BillingSubscription | null;
  currentSlug: string;
  annual: boolean;
  currency: PricingCurrency;
}

export type ChangeKind = 'new' | 'upgrade' | 'downgrade' | 'same';

export interface PlanAction {
  label: string;
  canBuy: boolean;
  kind: ChangeKind;
  /** What an upgrade costs today, once unused days are taken off. */
  upgrade: { today: number; credit: number } | null;
}

export function formatMoney(minor: number, currency: string): string {
  const major = minor / 100;
  return currency === 'NGN' ? `₦${Math.round(major).toLocaleString()}` : `$${major.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
}

export function formatDay(iso: string | null | undefined): string | null {
  return iso ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso)) : null;
}

export const hasExpired = (subscription: BillingSubscription | null) => subscription?.is_active === false;

/** On a paid plan with days left, so a switch is an upgrade or a downgrade and not a new purchase. */
const isRunning = (subscription: BillingSubscription | null) => !hasExpired(subscription) && (subscription?.change_credit_minor ?? null) !== null;

export function changeKind(monthlyMinor: number | null | undefined, { subscription, annual }: BuyContext): ChangeKind {
  if (!subscription || !isRunning(subscription) || !monthlyMinor) return 'new';
  const current = subscription.monthly_price_minor ?? 0;
  if (monthlyMinor !== current) return monthlyMinor > current ? 'upgrade' : 'downgrade';
  if (annual === Boolean(subscription.annual)) return 'same';
  return annual ? 'upgrade' : 'downgrade';
}

/** Mirrors PlanChangeService::upgradeCharge on the server. */
export function upgradeToday(monthlyMinor: number, { subscription, annual, currency }: BuyContext) {
  const period = monthlyMinor * (annual ? ANNUAL_MONTHS_CHARGED : 1);
  const minimum = currency === 'NGN' ? 5_000 : 100;
  const credit = Math.min(subscription?.change_credit_minor ?? 0, Math.max(0, period - minimum));
  return { today: period - credit, credit };
}

/** What the button for a plan says and whether it can be pressed. */
export function planAction(plan: Pick<BillingPlan, 'slug' | 'name' | 'price'>, context: BuyContext): PlanAction {
  const { subscription, currentSlug } = context;
  const minor = plan.price.amount_minor;
  const kind = changeKind(minor, context);
  const upgrade = kind === 'upgrade' && minor ? upgradeToday(minor, context) : null;
  const action = (label: string, canBuy: boolean): PlanAction => ({ label, canBuy, kind, upgrade });
  const endDay = formatDay(subscription?.current_period_end);

  if (subscription?.scheduled_change?.plan_slug === plan.slug) return action(endDay ? `Starts ${endDay}` : 'Starts next', false);
  if (plan.slug === currentSlug && (!isRunning(subscription) || kind === 'same')) {
    return subscription?.needs_renewal ? action('Renew plan', true) : action('Current plan', false);
  }
  if (kind === 'upgrade') return action(`Upgrade to ${plan.name}`, true);
  if (kind === 'downgrade') return action(endDay ? `Switch on ${endDay}` : 'Switch when this plan ends', true);
  return action(currentSlug === 'free' ? `Get ${plan.name}` : `Switch to ${plan.name}`, true);
}
