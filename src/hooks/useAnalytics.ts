import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  fetchAnalyticsApiUsage,
  fetchAnalyticsDomains,
  fetchAnalyticsEngagement,
  fetchAnalyticsOverview,
  fetchAnalyticsTemplates,
} from '@/lib/api/analytics';
import { queryKeys } from '@/lib/query-keys';
import { useAuth } from '@/hooks/useAuth';
import type { DashboardDates } from '@/types';

function useReport<T>(name: string, dates: DashboardDates, fetchReport: (dates: DashboardDates) => Promise<T>) {
  const { user } = useAuth();

  return useQuery({
    queryKey: queryKeys.analytics.report(name, dates),
    queryFn: () => fetchReport(dates),
    // The current numbers stay up while other dates load.
    placeholderData: keepPreviousData,
    enabled: Boolean(user?.onboarding_completed),
  });
}

export const useAnalyticsOverview = (dates: DashboardDates) => useReport('overview', dates, fetchAnalyticsOverview);
export const useAnalyticsEngagement = (dates: DashboardDates) => useReport('engagement', dates, fetchAnalyticsEngagement);
export const useAnalyticsDomains = (dates: DashboardDates) => useReport('domains', dates, fetchAnalyticsDomains);
export const useAnalyticsTemplates = (dates: DashboardDates) => useReport('templates', dates, fetchAnalyticsTemplates);
export const useAnalyticsApiUsage = (dates: DashboardDates) => useReport('api', dates, fetchAnalyticsApiUsage);
