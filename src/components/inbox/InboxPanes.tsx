import { TRAY } from '@/components/avara/styles';
import { EmptyState } from '@/components/EmptyState';
import { useInboxActions } from '@/hooks/useInboxActions';
import type { InboxList } from '@/hooks/useInboxList';
import { cn } from '@/lib/utils';
import type { SandboxInbox } from '@/types';
import { InboxDialogs } from './InboxDialogs';
import { InboxListHeader } from './InboxListHeader';
import { MessageList } from './MessageList';
import { MessageView } from './MessageView';

const PANE = cn(TRAY, 'min-h-0 min-w-0 flex-col overflow-hidden lg:flex');

/** The list beside the open email. On a phone, one at a time. */
export function InboxPanes({ inbox, list }: { inbox: SandboxInbox; list: InboxList }) {
  const actions = useInboxActions();

  return (
    <div className="grid min-h-0 flex-1 gap-4 p-3 lg:grid-cols-[20rem_minmax(0,1fr)] lg:p-4 xl:grid-cols-[22rem_minmax(0,1fr)]">
      <section aria-label="Emails" className={cn(PANE, list.reading ? 'hidden' : 'flex')}>
        <InboxListHeader inbox={inbox} list={list} actions={actions} />
        <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]">
          <MessageList list={list} />
        </div>
      </section>
      <section aria-label="Open email" className={cn(PANE, list.reading ? 'flex' : 'hidden')}>
        {list.selected ? (
          <MessageView key={list.selected.id} summary={list.selected} onBack={list.back} />
        ) : (
          <EmptyState art="inbox" className="my-auto" title="No email open" description={list.messages.length > 0 ? 'Pick one from the list to read it.' : undefined} />
        )}
      </section>
      <InboxDialogs inbox={inbox} actions={actions} />
    </div>
  );
}
