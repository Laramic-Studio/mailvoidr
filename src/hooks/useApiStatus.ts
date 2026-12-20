import { useHealth } from '@/hooks/useHealth';

/** The API's health as a short label and a dot colour. */
export function useApiStatus() {
  const { data: healthy, isLoading } = useHealth();
  if (isLoading) return { statusLabel: 'Checking status…', statusClass: 'bg-muted-foreground' };
  return healthy
    ? { statusLabel: 'All systems working', statusClass: 'bg-primary' }
    : { statusLabel: 'Service unreachable', statusClass: 'bg-destructive' };
}
