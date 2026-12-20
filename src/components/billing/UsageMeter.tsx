import type { BillingUsageMetric } from '@/types';
import { cn } from '@/lib/utils';

/** How much of one plan limit is used. With `warns` it turns amber from 80% and red from 95%. */
export function UsageMeter({ label, metric: { used, limit }, warns }: { label: string; metric: BillingUsageMetric; warns?: boolean }) {
  const percent = limit ? Math.min(100, (used / limit) * 100) : 0;
  const tone = warns && percent >= 95 ? 'bg-rose-600' : warns && percent >= 80 ? 'bg-amber-500' : 'bg-primary';

  return (
    <div className="min-w-0">
      <p className="text-[13px] text-muted-foreground">{label}</p>
      <p className="mt-1.5 text-[17px] font-medium tabular-nums tracking-tight">
        {used.toLocaleString()} <span className="text-[13px] font-normal text-muted-foreground">{limit === null ? 'no limit' : `of ${limit.toLocaleString()}`}</span>
      </p>
      <div aria-hidden className="mt-3 h-1.5 overflow-hidden rounded-full bg-foreground/[0.07]">
        <div className={cn('h-full rounded-full', tone)} style={{ width: `${used > 0 && limit ? Math.max(percent, 2) : 0}%` }} />
      </div>
    </div>
  );
}
