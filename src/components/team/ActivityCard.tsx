import { PillLink } from '@/components/avara/PillLink';
import { TRAY } from '@/components/avara/styles';
import { UserAvatar } from '@/components/BoringAvatar';
import { EmptyState } from '@/components/EmptyState';
import { QueryErrorState } from '@/components/QueryErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { useTeamActivity } from '@/hooks/useTeam';
import { formatRelativeTime } from '@/lib/relative-time';
import type { TeamActivity } from '@/types';

function ActivityRow({ item, index }: { item: TeamActivity; index: number }) {
  return (
    <li className="stagger-item flex items-center gap-3 py-3" style={{ ['--i' as string]: Math.min(index, 9) }}>
      <UserAvatar name={item.actor?.email ?? 'MailVoidr'} size={34} />
      <div className="min-w-0 flex-1">
        <p className="text-[13.5px] leading-snug [overflow-wrap:anywhere]">{item.summary}</p>
        <p className="mt-0.5 text-[12.5px] text-muted-foreground">{item.actor?.name ?? 'MailVoidr (automatic)'}</p>
      </div>
      <time dateTime={item.occurred_at} className="shrink-0 text-[12.5px] tabular-nums text-muted-foreground">
        {formatRelativeTime(item.occurred_at)}
      </time>
    </li>
  );
}

/** The latest changes in the workspace. The audit log has all of them. */
export function ActivityCard({ workspaceId }: { workspaceId: string | null }) {
  const query = useTeamActivity(workspaceId);
  const items = query.data?.data ?? [];

  const body = () => {
    if (query.isError) return <QueryErrorState error={query.error} subject="activity" onRetry={() => void query.refetch()} retrying={query.isFetching} />;
    if (query.isPending) {
      return (
        <div aria-busy className="space-y-7 py-4">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-4 w-full max-w-md rounded-full" />
          ))}
        </div>
      );
    }
    if (items.length === 0) return <EmptyState art="activity" testId="team-activity-empty" title="No activity yet" description="Invites, role changes and other updates show here." />;
    return (
      <>
        <ul className="divide-y divide-foreground/[0.06]">
          {items.map((item, index) => (
            <ActivityRow key={item.id} item={item} index={index} />
          ))}
        </ul>
        <div className="pb-2 pt-3">
          <PillLink small to="/dashboard/audit-log">Open audit log</PillLink>
        </div>
      </>
    );
  };

  return (
    <section aria-label="Activity" className={`${TRAY} px-6 py-3`}>
      {body()}
    </section>
  );
}
