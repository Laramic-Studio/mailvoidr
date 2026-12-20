import { PillButton } from '@/components/avara/PillButton';
import { TRAY } from '@/components/avara/styles';
import { EmptyState } from '@/components/EmptyState';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

/** Shown instead of the settings while there are none. Without `onAction`, the reader cannot fix it themselves. */
export function SmtpOff({ title, description, action, busy, onAction, testId }: { title: string; description: string; action?: string; busy?: boolean; onAction?: () => void; testId?: string }) {
  return (
    <div className={TRAY}>
      <EmptyState
        art="door"
        title={title}
        description={description}
        action={
          onAction && (
            <PillButton primary busy={busy} disabled={busy} data-testid={testId} onClick={onAction}>
              {action}
            </PillButton>
          )
        }
      />
    </div>
  );
}

export function SmtpSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading SMTP settings" className="grid gap-4 lg:gap-5 xl:grid-cols-2">
      {[0, 1].map((card) => (
        <div key={card} className={cn(TRAY, 'space-y-6 p-6')}>
          <Skeleton className="h-4 w-32 rounded-full" />
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-4 w-full rounded-full" />
          ))}
        </div>
      ))}
    </div>
  );
}
