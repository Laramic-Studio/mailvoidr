import { useQuery } from '@tanstack/react-query';
import { getBlogPost, listBlogPosts } from '@/lib/api/blog';
import { getApiErrorStatus } from '@/lib/api';
import { queryKeys } from '@/lib/query-keys';

const FIVE_MINUTES = 5 * 60_000;

export function useBlogPosts() {
  return useQuery({ queryKey: queryKeys.blog.all, queryFn: listBlogPosts, staleTime: FIVE_MINUTES });
}

export function useBlogPost(slug: string) {
  return useQuery({
    queryKey: queryKeys.blog.post(slug),
    queryFn: () => getBlogPost(slug),
    staleTime: FIVE_MINUTES,
    // A missing post stays missing; don't ask again.
    retry: (count, error) => getApiErrorStatus(error) !== 404 && count < 2,
  });
}
