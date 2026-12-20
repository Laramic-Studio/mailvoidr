import { Paperclip } from 'lucide-react';
import { FOCUS } from '@/components/avara/styles';
import { formatRelativeInboxTime, parseEmailAddress } from '@/lib/email-utils';
import { cn } from '@/lib/utils';
import type { EmailMessageSummary } from '@/types';

/** One email in the list. Unread ones are bolder and carry a dot. */
export function MessageRow({ message, open, onOpen }: { message: EmailMessageSummary; open: boolean; onOpen: () => void }) {
  const unread = !message.is_read;

  return (
    <button
      type="button"
      data-pill
      data-testid={`inbox-message-${message.id}`}
      aria-current={open || undefined}
      onClick={onOpen}
      className={cn('relative block w-full rounded-[1.1rem] px-3.5 py-3 text-left transition-colors duration-300', FOCUS, open && 'bg-foreground/[0.06]')}
    >
      <span className="flex items-center gap-2 text-[12.5px] text-muted-foreground">
        {unread && <span aria-label="Unread" role="img" className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />}
        <span className={cn('min-w-0 flex-1 truncate', unread && 'font-medium text-foreground')}>{parseEmailAddress(message.from).name}</span>
        {message.attachments_count > 0 && <Paperclip aria-label="Has attachments" className="h-3 w-3 shrink-0" />}
        <span className="shrink-0 tabular-nums">{formatRelativeInboxTime(message.created_at)}</span>
      </span>
      <span className={cn('mt-1 block truncate text-[13.5px]', unread ? 'font-semibold' : 'font-medium text-foreground/80')}>{message.subject || 'No subject'}</span>
      {message.preview && <span className="mt-0.5 block truncate text-[12.5px] text-muted-foreground">{message.preview}</span>}
    </button>
  );
}
