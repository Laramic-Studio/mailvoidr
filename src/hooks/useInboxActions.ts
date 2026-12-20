import { useState } from 'react';
import { useSandboxMutations } from '@/hooks/useSandbox';
import { report } from '@/lib/report';

/** Marking everything read, emptying the inbox, and which of its dialogs is open. */
export function useInboxActions() {
  const { markAllRead, clearAll } = useSandboxMutations();
  const [clearing, setClearing] = useState(false);
  const [showingSmtp, setShowingSmtp] = useState(false);

  async function clear() {
    if (await report(() => clearAll.mutateAsync(), 'Inbox cleared.', 'Could not clear the inbox.')) setClearing(false);
  }

  return {
    markRead: () => void report(() => markAllRead.mutateAsync(), 'All emails marked as read.', 'Could not mark the emails as read.'),
    markReadPending: markAllRead.isPending,
    clearing, setClearing, clear, clearPending: clearAll.isPending,
    showingSmtp, setShowingSmtp,
  };
}

export type InboxActions = ReturnType<typeof useInboxActions>;
