import { TRAY } from '@/components/avara/styles';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

/** Number cards, a chart and a list, while a report loads. */
export function ReportSkeleton({ label, testId }: { label: string; testId: string }) {
  return (
    <div data-testid={testId} role="status" aria-busy="true" aria-label={label} className="space-y-4 lg:space-y-5">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className={cn(TRAY, 'space-y-4 p-6')}>
            <Skeleton className="h-3.5 w-24 rounded-full" />
            <Skeleton className="h-7 w-20 rounded-full" />
            <Skeleton className="h-3 w-full max-w-[140px] rounded-full" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
        <div className={cn(TRAY, 'p-6 lg:col-span-2')}>
          <Skeleton className="h-4 w-32 rounded-full" />
          <Skeleton className="mt-6 h-64 w-full rounded-[1.1rem]" />
        </div>
        <div className={cn(TRAY, 'space-y-5 p-6')}>
          <Skeleton className="h-4 w-40 rounded-full" />
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-3.5 w-full rounded-full" />
          ))}
        </div>
      </div>
    </div>
  );
}
