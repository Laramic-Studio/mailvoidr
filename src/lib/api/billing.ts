import type {
  BillingCheckoutResponse,
  BillingContextResponse,
  BillingPlan,
  PlansResponse,
  PricingCurrency,
} from '@/types';
import { api } from '@/lib/api';

export async function fetchBilling(): Promise<BillingContextResponse> {
  const { data } = await api.get<BillingContextResponse>('/billing');
  return data;
}

export async function fetchBillingPlans(
  currency: PricingCurrency,
  volume: number,
): Promise<PlansResponse> {
  const { data } = await api.get<PlansResponse>('/plans', {
    params: { currency, volume },
  });
  return data;
}

export async function startBillingCheckout(payload: {
  plan_id: string;
  volume: number;
  currency: PricingCurrency;
  annual?: boolean;
}): Promise<BillingCheckoutResponse | BillingScheduledChangeResponse> {
  const { data } = await api.post<BillingCheckoutResponse | BillingScheduledChangeResponse>('/billing/checkout', payload);
  return data;
}

/** A downgrade: nothing to pay now, it starts when the current period ends. */
export interface BillingScheduledChangeResponse {
  scheduled: true;
  plan_slug: string;
  starts_at: string | null;
  message: string;
}

export async function cancelScheduledPlanChange(): Promise<{ message: string }> {
  const { data } = await api.delete<{ message: string }>('/billing/scheduled-change');
  return data;
}

/** Small card-only charge that saves a card for auto-renew; refunded once paid. */
export async function startCardSetup(): Promise<BillingCheckoutResponse> {
  const { data } = await api.post<BillingCheckoutResponse>('/billing/card-setup');
  return data;
}

export async function startBillingTopup(payload: {
  blocks: number;
}): Promise<BillingCheckoutResponse> {
  const { data } = await api.post<BillingCheckoutResponse>('/billing/topup', payload);
  return data;
}

export async function setBillingAutoRenew(payload: {
  enabled: boolean;
}): Promise<{ auto_renew: boolean; message: string }> {
  const { data } = await api.patch('/billing/auto-renew', payload);
  return data;
}

export async function confirmBillingCheckout(payload: {
  reference: string;
}): Promise<{
  message: string;
  kind?: 'plan' | 'renewal' | 'topup' | 'card_setup';
  plan_slug: string;
  /** Set when this workspace is one of the first paying customers. */
  founding_customer?: { number: number; of: number; first_payment: boolean } | null;
  subscription: BillingContextResponse['subscription'];
}> {
  const { data } = await api.post('/billing/checkout/confirm', payload);
  return data;
}

export type { BillingPlan };
