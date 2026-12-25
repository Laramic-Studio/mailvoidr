import { useQuery } from '@tanstack/react-query';
import { getDocsPage } from '@/content/docs/pages';
import { getSdkPage, isSdkPage } from '@/content/docs/sdks';
import type { DocsPage } from '@/content/docs/types';
import { getSdkAvailability } from '@/lib/api/sdks';
import { queryKeys } from '@/lib/query-keys';

/** A docs page. SDK pages also show whether the package can be installed yet, set in the admin portal. */
export function useDocsPage(slug: string): DocsPage {
  const isSdk = isSdkPage(slug);
  const { data, isPending } = useQuery({
    queryKey: queryKeys.sdks,
    queryFn: getSdkAvailability,
    enabled: isSdk,
    staleTime: 5 * 60_000,
    retry: 1,
  });

  return isSdk ? getSdkPage(slug, isPending ? 'loading' : data) : getDocsPage(slug);
}
