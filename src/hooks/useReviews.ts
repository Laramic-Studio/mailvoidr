import { useQuery } from '@tanstack/react-query';
import { listReviews } from '@/lib/api/reviews';
import { queryKeys } from '@/lib/query-keys';

const FIVE_MINUTES = 5 * 60_000;

export function useReviews() {
  return useQuery({ queryKey: queryKeys.reviews, queryFn: listReviews, staleTime: FIVE_MINUTES });
}
