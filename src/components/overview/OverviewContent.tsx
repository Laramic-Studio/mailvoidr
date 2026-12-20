import { MetricCard } from '@/components/avara/MetricCard';
import { overviewMetrics } from '@/lib/overview';
import { cn } from '@/lib/utils';
import type { DashboardOverviewResponse } from '@/types';
import { DeliveryOutcome } from './DeliveryOutcome';
import { RecentSends } from './RecentSends';
import { SendingActivity } from './SendingActivity';
import { TeamActivity } from './TeamActivity';
import { TopSenders } from './TopSenders';

/** Every card on the Overview page. `stale` dims them while other dates load. */
export function OverviewContent({ data, stale, onOpenSend }: { data: DashboardOverviewResponse; stale: boolean; onOpenSend: (id: string) => void }) {
  return (
    <div aria-busy={stale} className={cn('space-y-4 transition-opacity duration-300 lg:space-y-5', stale && 'opacity-50')}>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
        {overviewMetrics(data).map((metric, index) => (
          <MetricCard key={metric.key} metric={metric} index={index} testId={`overview-stat-${metric.key}`} />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
        <SendingActivity data={data} className="lg:col-span-2" />
        <DeliveryOutcome items={data.delivery_breakdown} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
        <RecentSends sends={data.recent_sends} onOpen={onOpenSend} className="lg:col-span-2" />
        <TeamActivity items={data.activity} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        <TopSenders domains={data.top_domains} templates={data.top_templates} />
      </div>
    </div>
  );
}
