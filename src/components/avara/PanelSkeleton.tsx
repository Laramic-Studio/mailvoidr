import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { TRAY } from './styles';

/** Stands in for a Panel while it loads. */
export function PanelSkeleton({ label, className }: { label: string; className?: string }) {
  return (
    <div role="status" aria-label={label} className={cn(TRAY, 'space-y-7 p-6', className)}>
      <Skeleton className="h-4 w-32 rounded-full" />
      {Array.from({ length: 4 }, (_, i) => (
        <Skeleton key={i} className="h-4 w-full rounded-full" />
      ))}
    </div>
  );
}
