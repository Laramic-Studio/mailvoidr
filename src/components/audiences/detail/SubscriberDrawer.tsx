import { useState } from 'react';
import { DRAWER } from '@/components/avara/styles';
import { StatusPill } from '@/components/newsletter/StatusPill';
import { QueryErrorState } from '@/components/QueryErrorState';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { useSubscriber } from '@/hooks/useNewsletter';
import { SubscriberDetails } from './SubscriberDetails';

/** One subscriber in full. Open while `id` is set. */
export function SubscriberDrawer({ audienceId, id, onClose }: { audienceId: string; id: string | null; onClose: () => void }) {
  // Keeps the last person on screen while the drawer slides shut.
  const [shownId, setShownId] = useState(id);
  if (id && id !== shownId) setShownId(id);
  const query = useSubscriber(audienceId, shownId ?? undefined);
  const person = query.data?.subscriber;

  return (
    <Sheet open={Boolean(id)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent data-testid="subscriber-drawer" className={DRAWER}>
        <header className="px-6 pb-5 pr-14 pt-6">
          <SheetTitle className="truncate text-lg font-medium tracking-tight">{person?.email ?? 'Subscriber'}</SheetTitle>
          <SheetDescription className="mt-1 truncate text-[13px]">{person ? person.name || 'No name given' : query.isError ? 'Could not load' : 'Loading…'}</SheetDescription>
          {person && <div className="mt-3"><StatusPill status={person.status} /></div>}
        </header>
        {person ? (
          <SubscriberDetails key={person.id} audienceId={audienceId} person={person} onDeleted={onClose} />
        ) : query.isError ? (
          <QueryErrorState error={query.error} subject="this subscriber" size="compact" onRetry={() => void query.refetch()} retrying={query.isFetching} />
        ) : (
          <div aria-busy className="space-y-4 px-6">
            {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-5 w-full rounded-full" />)}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
