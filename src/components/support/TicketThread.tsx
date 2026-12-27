import { MessageImages } from '@/components/support/MessageImages';
import { TRAY, WELL } from '@/components/avara/styles';
import { formatRelativeTime } from '@/lib/relative-time';
import { cn } from '@/lib/utils';
import type { SupportMessage } from '@/types/support';

/** The conversation, oldest first. Yours sits on the right. */
export function TicketThread({ messages }: { messages: SupportMessage[] }) {
  return (
    <ol aria-label="Conversation" aria-live="polite" className={cn(TRAY, 'space-y-6 p-5 sm:p-6')}>
      {messages.map((message) => (
        <li key={message.id} className={cn('flex flex-col gap-1.5', message.from_support ? 'items-start' : 'items-end')}>
          <p className="px-1 text-[12.5px] text-muted-foreground">
            <span className="font-medium text-foreground">{message.from_support ? 'Mailvoidr support' : 'You'}</span>{' '}
            <time dateTime={message.created_at} title={new Date(message.created_at).toLocaleString()}>
              {formatRelativeTime(message.created_at)}
            </time>
          </p>
          <div
            className={cn(
              'max-w-[min(38rem,90%)] whitespace-pre-wrap rounded-[1.25rem] px-4 py-3 text-[14px] leading-relaxed [overflow-wrap:anywhere]',
              message.from_support ? 'bg-primary/10' : WELL,
            )}
          >
            {message.body}
          </div>
          <MessageImages images={message.images} />
        </li>
      ))}
    </ol>
  );
}
