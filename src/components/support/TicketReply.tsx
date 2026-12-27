import { useState, type FormEvent } from 'react';
import { PillButton } from '@/components/avara/PillButton';
import { TextArea } from '@/components/avara/TextArea';
import { TRAY } from '@/components/avara/styles';
import { CcField } from '@/components/support/CcField';
import { ScreenshotField } from '@/components/support/ScreenshotField';
import { useScreenshots } from '@/hooks/useScreenshots';
import { useTicketMutations } from '@/hooks/useSupport';
import { report } from '@/lib/report';
import { cn } from '@/lib/utils';

/** Adds to the conversation. On a solved ticket this opens it again. */
export function TicketReply({ ticketId, copied, solved }: { ticketId: string; copied: string[]; solved: boolean }) {
  const { reply } = useTicketMutations();
  const [message, setMessage] = useState('');
  // Only sent once edited, so it never undoes what support changed.
  const [cc, setCc] = useState<string>();
  const screenshots = useScreenshots();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const text = message.trim();
    if (!text || reply.isPending) return;
    const sent = await report(() => reply.mutateAsync({ id: ticketId, message: text, cc, images: screenshots.images }), 'Reply sent.', 'Could not send your reply.');
    if (!sent) return;
    setMessage('');
    setCc(undefined);
    screenshots.clear();
  };

  return (
    <form onSubmit={submit} onPaste={screenshots.onPaste} className={cn(TRAY, 'space-y-4 p-5 sm:p-6')}>
      <TextArea
        label={solved ? 'Still not right? Reply to open this ticket again' : 'Your reply'}
        value={message}
        onChange={setMessage}
        maxLength={5000}
        data-testid="ticket-reply"
      />
      <ScreenshotField screenshots={screenshots} />
      <CcField value={cc ?? copied.join(', ')} onChange={setCc} />
      <div className="flex justify-end">
        <PillButton type="submit" primary busy={reply.isPending} disabled={reply.isPending || !message.trim()} data-testid="ticket-reply-send">
          Send reply
        </PillButton>
      </div>
    </form>
  );
}
