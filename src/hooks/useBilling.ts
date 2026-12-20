import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  confirmBillingCheckout,
  fetchBilling,
  setBillingAutoRenew,
  startBillingCheckout,
  startBillingTopup,
  startCardSetup,
  cancelScheduledPlanChange,
} from '@/lib/api/billing';
import { planHasFeature } from '@/lib/billing-display';
import { queryKeys } from '@/lib/query-keys';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspaceStore } from '@/stores/workspace-store';

export function useBilling() {
  const { user } = useAuth();
  const workspaceId = useWorkspaceStore((s) => s.workspaceId);

  return useQuery({
    queryKey: queryKeys.billing.context(workspaceId ?? undefined),
    queryFn: fetchBilling,
    enabled: Boolean(user?.onboarding_completed),
  });
}

export function useEmailSearchEnabled() {
  const { data } = useBilling();

  return planHasFeature(data?.plan?.limits ?? null, 'email_search');
}

/** How many days of email logs the plan keeps. Undefined while loading or when there is no limit. */
export function useLogRetentionDays() {
  const { data } = useBilling();
  const days = data?.plan?.limits?.log_retention_days;

  return typeof days === 'number' ? days : undefined;
}

export function usePlanFeature(feature: string) {
  const { data, isFetched } = useBilling();

  // Avoid hiding paid-plan nav while billing is still loading.
  if (!isFetched) return true;

  return planHasFeature(data?.plan?.limits ?? null, feature);
}

export function useBillingMutations() {
  const queryClient = useQueryClient();
  const workspaceId = useWorkspaceStore((s) => s.workspaceId);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.billing.context(workspaceId ?? undefined) });
    queryClient.invalidateQueries({ queryKey: queryKeys.credits.summary });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.overviews });
  };

  const checkout = useMutation({
    mutationFn: startBillingCheckout,
    onSuccess: (result) => {
      if ('scheduled' in result) invalidate();
    },
  });

  const cancelScheduledChange = useMutation({
    mutationFn: cancelScheduledPlanChange,
    onSuccess: invalidate,
  });

  const confirmCheckout = useMutation({
    mutationFn: confirmBillingCheckout,
    onSuccess: invalidate,
  });

  const topup = useMutation({
    mutationFn: startBillingTopup,
  });

  const cardSetup = useMutation({
    mutationFn: startCardSetup,
  });

  const autoRenew = useMutation({
    mutationFn: setBillingAutoRenew,
    onSuccess: invalidate,
  });

  return { checkout, confirmCheckout, topup, autoRenew, cardSetup, cancelScheduledChange };
}
