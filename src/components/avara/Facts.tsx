import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Plain label and value rows inside a Panel. */
export function Facts({ rows, className }: { rows: readonly (readonly [label: string, value: ReactNode])[]; className?: string }) {
  return (
    <dl className={cn('divide-y divide-foreground/[0.06] px-6 pb-3 text-[13.5px]', className)}>
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-6 py-3">
          <dt className="shrink-0 text-muted-foreground">{label}</dt>
          <dd className="min-w-0 text-right tabular-nums [overflow-wrap:anywhere]">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
