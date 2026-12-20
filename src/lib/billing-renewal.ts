import type { BillingSubscription } from '@/types';

/** "Visa ending 4081 (expires 12/28)", or null without a saved card. */
export function savedCard({ card }: BillingSubscription): string | null {
  if (!card) return null;
  const brand = card.brand ? card.brand.charAt(0).toUpperCase() + card.brand.slice(1) : 'Card';
  return `${brand} ending ${card.last4}${card.expires ? ` (expires ${card.expires})` : ''}`;
}

/** What happens to the plan on its end date. */
export function renewalText(
  subscription: BillingSubscription,
  { autoRenewEnabled, canAddCard, endDay }: { autoRenewEnabled: boolean; canAddCard: boolean; endDay: string },
): string {
  if (!autoRenewEnabled) return `Your plan ends on ${endDay}. Pay again on this page before then to keep it. We email you 5, 3 and 1 day before.`;
  if (subscription.auto_renew) {
    const amount = subscription.renewal_amount ? `${subscription.renewal_amount} to ` : '';
    return `We charge ${amount}${savedCard(subscription) ?? 'your saved card'} about a day before ${endDay}.`;
  }
  if (subscription.auto_renew_available) return `Off. Your plan ends on ${endDay} unless you renew it.`;
  if (canAddCard) return `You paid without a card, so your plan ends on ${endDay} unless you renew it. Add a card and we renew it for you.`;
  return `Your plan ends on ${endDay} unless you renew it. Pay by card next time to turn this on.`;
}
