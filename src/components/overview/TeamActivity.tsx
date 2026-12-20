import { Users } from 'lucide-react';
import { Panel } from '@/components/avara/Panel';
import { PillLink } from '@/components/avara/PillLink';
import { WELL } from '@/components/avara/styles';
import { EmptyState } from '@/components/EmptyState';
import { formatRelativeTime } from '@/lib/relative-time';
import { cn } from '@/lib/utils';
import type { DashboardActivityItem } from '@/types';

export function TeamActivity({ items }: { items: DashboardActivityItem[] }) {
  return (
    <Panel title="Team activity" action={<PillLink small to="/dashboard/audit-log">View all</PillLink>}>
      {items.length === 0 ? (
        <EmptyState art="activity" size="compact" className="my-auto" title="No activity yet" description="Invites, new members and role changes show here." />
      ) : (
        <ul className="space-y-4 px-6 pb-6 pt-1">
          {items.map((item, index) => (
              <li key={item.id} className="stagger-item flex items-start gap-3" style={{ ['--i' as string]: index }}>
                <span aria-hidden className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted-foreground', WELL)}>
                  <Users className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[13.5px] leading-snug [overflow-wrap:anywhere]">{item.summary}</p>
                  <p className="mt-0.5 text-[12.5px] text-muted-foreground">
                    {item.actor} · {formatRelativeTime(item.occurred_at)}
                  </p>
                </div>
              </li>
            ))}
        </ul>
      )}
    </Panel>
  );
}
