import { publicApi } from '@/lib/api';
import type { StatusReport } from '@/types/status';

export async function getStatus(): Promise<StatusReport> {
  const { data } = await publicApi.get<{ data: StatusReport }>('/public/status');
  return data.data;
}
