import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Loader2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  useNotificationMutations,
  useNotifications,
  useUnreadNotificationCount,
} from '@/hooks/useNotifications';
import { PillButton } from '@/components/avara/PillButton';
import { cn } from '@/lib/utils';

function formatWhen(value: string | null | undefined) {
  if (!value) return '';
  return new Date(value).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const { data: unreadCount = 0 } = useUnreadNotificationCount();
  const { data, isLoading } = useNotifications(open);
  const { markRead, markAllRead } = useNotificationMutations();
  const notifications = data?.data ?? [];

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <PillButton data-testid="topbar-notifications" className="relative w-9 px-0" aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}>
          <Bell className="h-4 w-4" />
          {unreadCount > 0 ? <span className="pop-in absolute right-2 top-2 h-2 w-2 rounded-full bg-primary ring-2 ring-background" /> : null}
        </PillButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-[22rem] max-w-[calc(100vw-1rem)]">
        <div className="flex items-center justify-between px-3 pb-2 pt-2">
          <div className="text-[14px] font-medium">Notifications</div>
          {unreadCount > 0 ? (
            <button
              type="button"
              className="inline-flex items-center gap-1.5 text-[12.5px] text-muted-foreground transition-colors hover:text-foreground"
              disabled={markAllRead.isPending}
              onClick={() => markAllRead.mutate()}
            >
              <CheckCheck className="h-3 w-3" />
              Mark all read
            </button>
          ) : null}
        </div>
        <div className="max-h-80 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-8 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="px-3 py-8 text-center text-[13px] text-muted-foreground">
              No notifications yet.
            </div>
          ) : (
            notifications.map((item) => {
              const unread = !item.read_at;
              const content = (
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <div className={cn('flex items-start gap-2 text-[13.5px]', unread && 'font-medium')}>
                    <span className="min-w-0 flex-1">{item.title}</span>
                    {unread ? <span aria-label="Unread" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" /> : null}
                  </div>
                  {item.body ? (
                    <div className="text-[12.5px] text-muted-foreground">{item.body}</div>
                  ) : null}
                  <div className="text-[12px] text-muted-foreground">{formatWhen(item.created_at)}</div>
                </div>
              );

              if (item.href) {
                return (
                  <DropdownMenuItem key={item.id} asChild className="cursor-pointer items-start py-2.5">
                    <Link
                      to={item.href}
                      onClick={() => {
                        if (unread) markRead.mutate(item.id);
                      }}
                    >
                      {content}
                    </Link>
                  </DropdownMenuItem>
                );
              }

              return (
                <DropdownMenuItem
                  key={item.id}
                  className="cursor-pointer items-start py-2.5"
                  onClick={() => {
                    if (unread) markRead.mutate(item.id);
                  }}
                >
                  {content}
                </DropdownMenuItem>
              );
            })
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
