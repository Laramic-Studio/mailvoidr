import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchDashboardOverview } from '@/lib/api/dashboard';
import { queryKeys } from '@/lib/query-keys';
import { useAuth } from '@/hooks/useAuth';
import type { DashboardDates } from '@/types';

export function useDashboardOverview(dates: DashboardDates) {
  const { user } = useAuth();

  return useQuery({
    queryKey: queryKeys.dashboard.overview(dates),
    queryFn: () => fetchDashboardOverview(dates),
    // The current numbers stay up while other dates load.
    placeholderData: keepPreviousData,
    enabled: Boolean(user?.onboarding_completed),
  });
}
