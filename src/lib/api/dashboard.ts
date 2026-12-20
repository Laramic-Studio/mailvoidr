import type { DashboardDates, DashboardOverviewResponse } from '@/types';
import { api } from '@/lib/api';

export async function fetchDashboardOverview(
  dates: DashboardDates,
): Promise<DashboardOverviewResponse> {
  const { data } = await api.get<DashboardOverviewResponse>('/dashboard/overview', {
    params: dates,
  });
  return data;
}

export async function fetchDashboardActivity(): Promise<{
  data: DashboardOverviewResponse['activity'];
}> {
  const { data } = await api.get<{ data: DashboardOverviewResponse['activity'] }>(
    '/dashboard/activity',
  );
  return data;
}
