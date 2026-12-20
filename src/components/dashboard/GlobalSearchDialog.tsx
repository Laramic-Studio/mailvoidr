import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Globe, Inbox, Mail, Search } from 'lucide-react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { FOCUS, WELL, WELL_HOVER } from '@/components/avara/styles';
import { useGlobalSearch } from '@/hooks/useSearch';
import { cn } from '@/lib/utils';
import type { SearchGroupType, SearchResultItem } from '@/types';

const GROUP_ICONS: Record<SearchGroupType, typeof Mail> = {
  sends: Mail,
  templates: FileText,
  domains: Globe,
  virtual_emails: Inbox,
};

interface GlobalSearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GlobalSearchDialog({ open, onOpenChange }: GlobalSearchDialogProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const { data, isFetching, isPending, isError } = useGlobalSearch(debouncedQuery, open);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setDebouncedQuery('');
    }
  }, [open]);

  function goTo(item: SearchResultItem) {
    onOpenChange(false);
    navigate(item.href);
  }

  const hasQuery = debouncedQuery.length >= 1;
  const showLoading = hasQuery && (isPending || isFetching);
  const groups = data?.groups ?? [];

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} shouldFilter={false}>
      <CommandInput
        placeholder="Search logs, templates, domains, virtual emails…"
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        {!hasQuery ? (
          <CommandEmpty>Type to search your workspace.</CommandEmpty>
        ) : showLoading ? (
          <CommandEmpty>Searching…</CommandEmpty>
        ) : isError ? (
          <CommandEmpty>Search failed. Try again.</CommandEmpty>
        ) : groups.length === 0 ? (
          <CommandEmpty>No results for “{debouncedQuery}”.</CommandEmpty>
        ) : (
          groups.map((group) => (
            <CommandGroup key={group.type} heading={group.label}>
              {group.items.map((item) => {
                const Icon = GROUP_ICONS[group.type];
                return (
                  <CommandItem
                    key={`${group.type}-${item.id}`}
                    value={`${group.type}-${item.id}`}
                    onSelect={() => goTo(item)}
                  >
                    <Icon className="text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13px]">{item.title}</div>
                      {item.subtitle ? (
                        <div className="truncate text-[11px] text-muted-foreground">{item.subtitle}</div>
                      ) : null}
                    </div>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          ))
        )}
      </CommandList>
    </CommandDialog>
  );
}

const SHORTCUT = /Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘K' : 'Ctrl K';

interface GlobalSearchTriggerProps {
  onOpen: () => void;
}

export function GlobalSearchTrigger({ onOpen }: GlobalSearchTriggerProps) {
  return (
    <button
      type="button"
      data-testid="global-search"
      aria-label="Search this workspace"
      onClick={onOpen}
      className={cn('flex h-9 w-9 items-center justify-center gap-2.5 rounded-full text-[13.5px] text-muted-foreground transition-colors duration-300 hover:text-foreground md:w-64 md:justify-start md:pl-3.5 md:pr-1.5', WELL, WELL_HOVER, FOCUS)}
    >
      <Search className="h-4 w-4 shrink-0" />
      <span className="hidden flex-1 text-left md:block">Search</span>
      <kbd className="hidden rounded-full bg-card px-2 py-0.5 font-sans text-[11.5px] shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-white/[0.08] md:block">{SHORTCUT}</kbd>
    </button>
  );
}

export function useGlobalSearchShortcut(onOpen: () => void, enabled = true) {
  useEffect(() => {
    if (!enabled) {
      return;
    }

    function onKeyDown(event: KeyboardEvent) {
      const target = event.target;

      if (
        target instanceof HTMLElement
        && (target.isContentEditable
          || target.tagName === 'INPUT'
          || target.tagName === 'TEXTAREA'
          || target.tagName === 'SELECT')
      ) {
        return;
      }

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        onOpen();
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onOpen, enabled]);
}
