import { publicApi } from '@/lib/api';
import type { Review } from '@/types/review';

export async function listReviews(): Promise<Review[]> {
  const { data } = await publicApi.get<{ data: Review[] }>('/public/reviews');
  return data.data;
}
