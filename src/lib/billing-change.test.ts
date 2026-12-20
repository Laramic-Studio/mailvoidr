import { describe, expect, it } from 'vitest';
import type { BillingPlanPrice, BillingSubscription } from '@/types';
import { planAction, upgradeToday, type BuyContext } from './billing-change';

const price = (amount_minor: number): BillingPlanPrice => ({ currency: 'NGN', amount: amount_minor / 100, amount_minor, formatted: '', usd_amount: null });
const lite = { slug: 'lite', name: 'Lite', price: price(300_000) };
const starter = { slug: 'starter', name: 'Starter', price: price(1_800_000) };
const growth = { slug: 'growth', name: 'Growth', price: price(7_000_000) };
const paid = { id: 's', is_active: true, monthly_price_minor: 1_800_000, change_credit_minor: 900_000, annual: false, current_period_end: '2026-12-28T12:00:00Z' } as BillingSubscription;
const on = (subscription: BillingSubscription | null, patch: Partial<BuyContext> = {}): BuyContext => ({ subscription, currentSlug: subscription ? 'starter' : 'free', annual: false, currency: 'NGN', ...patch });

describe('planAction', () => {
  it('sells a first plan', () => {
    expect(planAction(starter, on(null))).toMatchObject({ label: 'Get Starter', canBuy: true, kind: 'new', upgrade: null });
  });

  it('credits unused days on an upgrade and delays a downgrade', () => {
    expect(planAction(growth, on(paid))).toMatchObject({ label: 'Upgrade to Growth', canBuy: true, upgrade: { today: 6_100_000, credit: 900_000 } });
    expect(planAction(lite, on(paid))).toMatchObject({ label: 'Switch on 28 Dec 2026', canBuy: true, kind: 'downgrade' });
  });

  it('only lets the current plan be bought to renew it or pay yearly', () => {
    expect(planAction(starter, on(paid))).toMatchObject({ label: 'Current plan', canBuy: false });
    expect(planAction(starter, on({ ...paid, needs_renewal: true }))).toMatchObject({ label: 'Renew plan', canBuy: true });
    expect(planAction(starter, on(paid, { annual: true }))).toMatchObject({ canBuy: true, kind: 'upgrade' });
  });

  it('blocks a plan that is already lined up', () => {
    const scheduled = { ...paid, scheduled_change: { plan_slug: 'lite' } } as BillingSubscription;
    expect(planAction(lite, on(scheduled)).canBuy).toBe(false);
  });

  it('never credits below the smallest charge', () => {
    expect(upgradeToday(10_000, on({ ...paid, change_credit_minor: 99_999 }))).toEqual({ today: 5_000, credit: 5_000 });
  });
});
