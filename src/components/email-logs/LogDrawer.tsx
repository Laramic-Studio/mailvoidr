import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { StatusPill } from '@/components/avara/StatusPill';
import { DRAWER } from '@/components/avara/styles';
import { QueryErrorState } from '@/components/QueryErrorState';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { useSendDetail, useSendLogMutations } from '@/hooks/useSends';
import { toastError, toastSuccess } from '@/lib/toast';
import { LogDetails } from './LogDetails';

/** One email in full. Open while `id` is set. */
export function LogDrawer({ id, onClose }: { id: string | null; onClose: () => void }) {
  // Keeps the last email on screen while the drawer slides shut.
  const [shownId, setShownId] = useState(id);
  if (id && id !== shownId) setShownId(id);

  const { data, isError, error, refetch, isFetching } = useSendDetail(shownId);
  const { retry } = useSendLogMutations();
  const log = data?.email_send;
  const canRetry = log?.is_mine && (log.status === 'failed' || log.status === 'bounced');

  async function handleRetry() {
    if (!shownId) return;
    try {
      const result = await retry.mutateAsync(shownId);
      toastSuccess(result.message);
    } catch (err) {
      toastError(err, 'Could not retry send.');
    }
  }

  return (
    <Sheet open={Boolean(id)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        data-testid="log-drawer"
        className={DRAWER}
      >
        <header className="px-6 pb-5 pr-14 pt-6">
          <SheetTitle className="truncate text-lg font-medium tracking-tight">{log ? log.subject || 'No subject' : 'Email details'}</SheetTitle>
          <SheetDescription className="mt-1 truncate text-[13px]">{log?.recipient ?? (isError ? 'Could not load' : 'Loading…')}</SheetDescription>
          {log && (
            <div className="mt-3">
              <StatusPill status={log.status} />
            </div>
          )}
        </header>

        <div className="flex-1 overflow-y-auto px-6 pb-6">
          {log ? (
            <LogDetails log={log} timeline={data?.timeline ?? []} />
          ) : isError ? (
            <QueryErrorState error={error} subject="this email" size="compact" onRetry={() => void refetch()} retrying={isFetching} />
          ) : (
            <div aria-busy className="space-y-4">
              {Array.from({ length: 6 }, (_, i) => (
                <Skeleton key={i} className="h-5 w-full rounded-full" />
              ))}
            </div>
          )}
        </div>

        {log && (
          <footer className="flex items-center justify-between gap-4 border-t border-border/60 px-6 py-4">
            <p className="text-[12.5px] text-muted-foreground">
              {!log.is_mine ? 'Only the person who sent this email can retry it.' : canRetry ? 'This email did not arrive.' : 'Only failed or bounced emails can be retried.'}
            </p>
            <PillButton icon={RotateCcw} busy={retry.isPending} data-testid="log-retry" disabled={!canRetry || retry.isPending} onClick={handleRetry}>
              Retry
            </PillButton>
          </footer>
        )}
      </SheetContent>
    </Sheet>
  );
}
