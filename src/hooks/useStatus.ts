import { useQuery } from "@tanstack/react-query";
import { getStatus } from "@/lib/api/status";
import { queryKeys } from "@/lib/query-keys";

/** The public status report, refreshed every minute while the page is open. */
export function useStatus() {
  return useQuery({
    queryKey: queryKeys.status,
    queryFn: getStatus,
    retry: 1,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}
