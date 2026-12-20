import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PRICING_TIERS } from '@/content/marketing/pricing';
import { useBillingMutations } from '@/hooks/useBilling';
import { toastError, toastSuccess } from '@/lib/toast';

interface Celebration {
  number: number;
  of: number;
  plan: string;
}

/** Handles coming back from Paystack: confirms the payment once, and celebrates a founding customer's first. */
export function useCheckoutReturn() {
  const [params, setParams] = useSearchParams();
  const { confirmCheckout } = useBillingMutations();
  const confirm = confirmCheckout.mutateAsync;
  const confirmed = useRef<string | null>(null);
  const [celebration, setCelebration] = useState<Celebration | null>(() => {
    // Dev only: /dashboard/billing?celebrate=3 previews the celebration.
    const preview = Number(params.get('celebrate'));
    return import.meta.env.DEV && preview > 0 ? { number: preview, of: 10, plan: 'Starter' } : null;
  });

  useEffect(() => {
    const state = params.get('checkout');
    const reference = params.get('reference') ?? params.get('trxref');

    if (state === 'cancelled') {
      toastError('Checkout cancelled.');
      setParams({}, { replace: true });
    }
    if (state !== 'paystack' || !reference || confirmed.current === reference) return;

    confirmed.current = reference;
    confirm({ reference })
      .then((result) => {
        const founding = result.founding_customer;
        const seenKey = `mv_founding_celebrated_${result.subscription?.id ?? ''}`;
        if (!founding?.first_payment || localStorage.getItem(seenKey)) return void toastSuccess(result.message);
        localStorage.setItem(seenKey, '1');
        setCelebration({ number: founding.number, of: founding.of, plan: PRICING_TIERS.find((tier) => tier.slug === result.plan_slug)?.name ?? '' });
      })
      .catch((error) => toastError(error, 'Could not confirm Paystack payment.'))
      .finally(() => setParams({}, { replace: true }));
  }, [params, setParams, confirm]);

  return { celebration, dismiss: () => setCelebration(null) };
}
