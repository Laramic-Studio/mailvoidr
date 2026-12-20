import { useState } from 'react';
import type { WebhookDeliveryFilters } from '@/types';

type Result = NonNullable<WebhookDeliveryFilters['result']> | '';

/** Which deliveries to list. Changing a filter goes back to the first page. */
export function useDeliveryFilters() {
  const [endpointId, setEndpointId] = useState('all');
  const [result, setResult] = useState<Result>('');
  const [page, setPage] = useState(1);

  const show = (nextEndpoint: string, nextResult: Result) => {
    setEndpointId(nextEndpoint);
    setResult(nextResult);
    setPage(1);
  };

  return {
    endpointId,
    result,
    setPage,
    setEndpoint: (next: string) => show(next, result),
    setResult: (next: string) => show(endpointId, next as Result),
    show,
    clear: () => show('all', ''),
    active: endpointId !== 'all' || result !== '',
    params: { webhook_id: endpointId === 'all' ? undefined : endpointId, result: result || undefined, page } satisfies WebhookDeliveryFilters,
  };
}

export type DeliveryFilters = ReturnType<typeof useDeliveryFilters>;
