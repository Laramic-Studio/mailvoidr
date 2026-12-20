import { MailOpen, Plug, RefreshCw, Trash2 } from 'lucide-react';
import { IconAction } from '@/components/avara/IconAction';
import { PillTabs } from '@/components/avara/PillTabs';
import { SearchField } from '@/components/avara/SearchField';
import type { InboxActions } from '@/hooks/useInboxActions';
import type { InboxList } from '@/hooks/useInboxList';
import type { SandboxInbox } from '@/types';

/** The title, actions, search and read-state filters above the list. */
export function InboxListHeader({ inbox, list, actions }: { inbox: SandboxInbox; list: InboxList; actions: InboxActions }) {
  return (
    <header className="space-y-3 px-4 pb-3 pt-4">
      <div className="flex items-center justify-between gap-2 pl-2">
        <h1 className="text-[15px] font-medium tracking-tight">Sandbox inbox</h1>
        <div className="flex items-center">
          <IconAction icon={Plug} label="SMTP settings" data-testid="inbox-smtp" onClick={() => actions.setShowingSmtp(true)} />
          <IconAction icon={RefreshCw} label="Refresh" busy={list.refreshing} disabled={list.refreshing} data-testid="inbox-refresh" onClick={list.refresh} />
          <IconAction icon={MailOpen} label="Mark all as read" disabled={inbox.unread_count === 0 || actions.markReadPending} data-testid="inbox-mark-read" onClick={actions.markRead} />
          <IconAction icon={Trash2} label="Delete all emails" data-testid="inbox-clear" onClick={() => actions.setClearing(true)} />
        </div>
      </div>
      <SearchField testId="inbox-search" value={list.searchText} onChange={list.setSearchText} placeholder="Search emails" />
      <PillTabs
        testId="inbox-filter"
        label="Show"
        fullWidth
        items={[
          { value: 'all', label: 'All' },
          { value: 'unread', label: inbox.unread_count > 0 ? `Unread (${inbox.unread_count.toLocaleString()})` : 'Unread' },
          { value: 'read', label: 'Read' },
        ]}
        value={list.readFilter}
        onChange={(value) => list.setReadFilter(value as 'all' | 'unread' | 'read')}
      />
    </header>
  );
}
