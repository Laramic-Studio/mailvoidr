import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchPlans } from '@/lib/api/plans';
import type { PricingCurrency } from '@/types';
import { queryKeys } from '@/lib/query-keys';

/** `keepPrevious` leaves the last prices up while new ones load; check `isPlaceholderData` before charging. */
export function usePlans(currency: PricingCurrency, volume: number, { keepPrevious = false } = {}) {
  return useQuery({
    queryKey: queryKeys.plans.list(currency, volume),
    queryFn: () => fetchPlans(currency, volume),
    staleTime: 60_000,
    placeholderData: keepPrevious ? keepPreviousData : undefined,
  });
}
