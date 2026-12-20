import { InboxOff } from '@/components/inbox/InboxOff';
import { InboxPanes } from '@/components/inbox/InboxPanes';
import { InboxWaiting } from '@/components/inbox/InboxWaiting';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { QueryErrorState } from '@/components/QueryErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { useInboxList } from '@/hooks/useInboxList';
import { useSandbox } from '@/hooks/useSandbox';

export default function Inbox() {
  const sandbox = useSandbox();
  const inbox = sandbox.data?.inbox;
  const list = useInboxList(Boolean(inbox));

  if (sandbox.isError) {
    return (
      <DashboardLayout>
        <QueryErrorState framed error={sandbox.error} subject="your sandbox inbox" onRetry={() => void sandbox.refetch()} retrying={sandbox.isFetching} />
      </DashboardLayout>
    );
  }
  if (sandbox.isPending) {
    return (
      <DashboardLayout flush>
        <div role="status" aria-label="Loading your sandbox inbox" className="grid flex-1 gap-4 p-3 lg:grid-cols-[20rem_1fr] lg:p-4 xl:grid-cols-[22rem_1fr]">
          <Skeleton className="rounded-[1.75rem]" />
          <Skeleton className="hidden rounded-[1.75rem] lg:block" />
        </div>
      </DashboardLayout>
    );
  }
  if (!inbox) return <InboxOff />;
  if (list.query.isSuccess && list.messages.length === 0 && !list.filtered) return <InboxWaiting inbox={inbox} />;

  return (
    <DashboardLayout flush>
      <InboxPanes inbox={inbox} list={list} />
    </DashboardLayout>
  );
}
