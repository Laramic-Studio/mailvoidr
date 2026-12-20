import { useState } from 'react';
import { TableCard } from '@/components/avara/TableCard';
import { EmptyState, EmptyStateButton } from '@/components/EmptyState';
import { MetaPager } from '@/components/newsletter/MetaPager';
import { useSubscriberList } from '@/hooks/useSubscriberList';
import { SUBSCRIBER_COLUMNS } from './subscriberColumns';
import { SubscriberDrawer } from './SubscriberDrawer';
import { SubscriberFilters } from './SubscriberFilters';

export function SubscribersCard({ audienceId, onAdd }: { audienceId: string; onAdd?: () => void }) {
  const list = useSubscriberList(audienceId);
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <>
      <TableCard
        subject="subscribers"
        query={list.query}
        toolbar={<SubscriberFilters list={list} />}
        rows={list.rows}
        columns={SUBSCRIBER_COLUMNS}
        onRowClick={(person) => setOpenId(person.id)}
        rowTestId={(person) => `subscriber-${person.id}`}
        filtered={list.filtered}
        onClearFilters={list.clear}
        empty={
          <EmptyState
            art="team"
            title="No subscribers yet"
            description="Share a signup form, import a list, or add someone who asked to join."
            action={onAdd && <EmptyStateButton onClick={onAdd}>Add subscriber</EmptyStateButton>}
          />
        }
        footer={list.meta && <MetaPager meta={list.meta} busy={list.query.isFetching} onChange={list.setPage} testId="subscribers" />}
      />
      <SubscriberDrawer audienceId={audienceId} id={openId} onClose={() => setOpenId(null)} />
    </>
  );
}
