import { MetricCard, type Metric } from '@/components/avara/MetricCard';
import { cn } from '@/lib/utils';

/** A row of headline numbers, two across on phones. */
export function MetricGrid({ metrics }: { metrics: readonly (Omit<Metric, 'key' | 'note'> & { note?: string })[] }) {
  return (
    <div className={cn('grid grid-cols-2 gap-3 sm:gap-4', metrics.length % 3 === 0 ? 'lg:grid-cols-3' : 'lg:grid-cols-4')}>
      {metrics.map((metric, index) => (
        <MetricCard key={metric.label} index={index} metric={{ note: '', ...metric, key: metric.label }} />
      ))}
    </div>
  );
}
