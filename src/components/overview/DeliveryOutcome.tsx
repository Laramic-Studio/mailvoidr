import { CircleCheck, CircleX, MailOpen, MousePointerClick, Undo2 } from 'lucide-react';
import { BarList } from '@/components/avara/BarList';
import { Panel } from '@/components/avara/Panel';
import { EmptyState } from '@/components/EmptyState';
import type { DashboardDeliveryBreakdownItem } from '@/types';

const LOOK = {
  delivered: { icon: CircleCheck },
  bounced: { icon: Undo2, color: 'bg-amber-500/20' },
  failed: { icon: CircleX, color: 'bg-rose-500/20' },
  opened: { icon: MailOpen },
  clicked: { icon: MousePointerClick },
};

/** What happened to the emails, each as a share of all that were sent. */
export function DeliveryOutcome({ items }: { items: DashboardDeliveryBreakdownItem[] }) {
  return (
    <Panel title="Delivery results">
      {items.every((item) => item.percent === 0) ? (
        <EmptyState art="activity" size="compact" className="my-auto" title="No results yet" description="Delivered, bounced and failed emails show here." />
      ) : (
        <div className="px-4 pb-5">
          <BarList items={items.map((item) => ({ ...item, ...LOOK[item.key as keyof typeof LOOK] }))} />
        </div>
      )}
    </Panel>
  );
}
