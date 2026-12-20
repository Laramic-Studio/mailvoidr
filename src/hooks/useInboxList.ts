import { useEffect, useMemo, useState } from 'react';
import { useIsFetching, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { useSandboxMessages } from '@/hooks/useSandbox';
import { useSandboxRealtime } from '@/hooks/useSandboxRealtime';
import { queryKeys } from '@/lib/query-keys';

const SESSION_KEY = 'sandboxSelectedEmailId';

/** The messages in the sandbox inbox: search, read-state filter, live updates, and which one is open. */
export function useInboxList(enabled: boolean) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const refreshing = useIsFetching({ queryKey: queryKeys.sandbox.all }) > 0;
  const [searchText, setSearchText] = useState('');
  const [search, setSearch] = useState('');
  const [readFilter, setReadFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [selectedId, setSelectedId] = useState(() => sessionStorage.getItem(SESSION_KEY));
  /** On a phone the list and the message take turns. */
  const [reading, setReading] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(searchText.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [searchText]);

  const query = useSandboxMessages({ search, unread: readFilter === 'unread', read: readFilter === 'read' }, enabled);
  const messages = useMemo(() => query.data?.pages.flatMap((page) => page.data) ?? [], [query.data]);
  useSandboxRealtime({ userId: user?.id, enabled: enabled && Boolean(user?.onboarding_completed), search, readFilter });

  // Opens the newest message when the open one is not in the list.
  useEffect(() => {
    if (!query.isSuccess || messages.some((message) => message.id === selectedId)) return;
    setSelectedId(messages[0]?.id ?? null);
    if (messages.length === 0) setReading(false);
  }, [query.isSuccess, messages, selectedId]);

  useEffect(() => {
    if (selectedId) sessionStorage.setItem(SESSION_KEY, selectedId);
    else sessionStorage.removeItem(SESSION_KEY);
  }, [selectedId]);

  return {
    query, messages, refreshing,
    /** Everything on the page: counts, list and the open email. */
    refresh: () => void queryClient.invalidateQueries({ queryKey: queryKeys.sandbox.all }),
    searchText, setSearchText,
    readFilter, setReadFilter,
    filtered: search !== '' || readFilter !== 'all',
    selected: messages.find((message) => message.id === selectedId) ?? null,
    open: (id: string) => {
      setSelectedId(id);
      setReading(true);
    },
    reading,
    back: () => setReading(false),
  };
}

export type InboxList = ReturnType<typeof useInboxList>;
