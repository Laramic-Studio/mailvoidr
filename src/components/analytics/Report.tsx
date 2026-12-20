import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { MetricCard, type Metric } from '@/components/avara/MetricCard';
import { QueryErrorState } from '@/components/QueryErrorState';
import { ReportSkeleton } from '@/components/ReportSkeleton';
import { cn } from '@/lib/utils';

/** One report: loading, error, then four numbers with its charts and tables under them. */
export function Report<T>({ query, metrics, children }: { query: UseQueryResult<T>; metrics: (data: T) => Metric[]; children: (data: T) => ReactNode }) {
  const { data, isError, error, refetch, isFetching, isPlaceholderData } = query;

  if (isError) return <QueryErrorState framed error={error} subject="analytics" onRetry={() => void refetch()} retrying={isFetching} />;
  if (!data) return <ReportSkeleton label="Loading analytics" testId="analytics-loading" />;

  return (
    <div aria-busy={isPlaceholderData} className={cn('space-y-4 transition-opacity duration-300 lg:space-y-5', isPlaceholderData && 'opacity-50')}>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
        {metrics(data).map((metric, index) => (
          <MetricCard key={metric.key} metric={metric} index={index} testId={`analytics-stat-${metric.key}`} />
        ))}
      </div>
      {children(data)}
    </div>
  );
}
