import { useState, type FormEvent } from 'react';
import { PillButton } from '@/components/avara/PillButton';
import { SelectField } from '@/components/avara/SelectField';
import { TextArea } from '@/components/avara/TextArea';
import { TextField } from '@/components/avara/TextField';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { CcField } from '@/components/support/CcField';
import { ScreenshotField } from '@/components/support/ScreenshotField';
import { useScreenshots } from '@/hooks/useScreenshots';
import type { NewTicketForm } from '@/hooks/useNewTicket';
import { TICKET_TOPICS } from '@/lib/support';
import type { TicketTopic } from '@/types/support';

function TicketForm({ form }: { form: NewTicketForm }) {
  const [topic, setTopic] = useState<TicketTopic>('problem');
  const [subject, setSubject] = useState(form.subject.slice(0, 150));
  const [message, setMessage] = useState('');
  const [cc, setCc] = useState('');
  const screenshots = useScreenshots();
  const ready = subject.trim() !== '' && message.trim() !== '';

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (ready && !form.sending) void form.send({ topic, subject: subject.trim(), message: message.trim(), cc, images: screenshots.images });
  };

  return (
    <form onSubmit={submit} onPaste={screenshots.onPaste} className="space-y-4">
      <DialogHeader>
        <DialogTitle>New ticket</DialogTitle>
        <DialogDescription className="text-[13px]">We’ll reply here and by email.</DialogDescription>
      </DialogHeader>
      <SelectField label="What is it about?" value={topic} onValueChange={(value) => setTopic(value as TicketTopic)} options={TICKET_TOPICS} />
      <TextField label="Subject" value={subject} onChange={setSubject} maxLength={150} placeholder="My domain won’t verify" data-testid="ticket-subject" />
      <TextArea
        label="What happened?"
        value={message}
        onChange={setMessage}
        rows={5}
        maxLength={5000}
        placeholder="What you were doing, and any error you saw."
        note="Don’t include passwords or API keys."
        data-testid="ticket-message"
      />
      <ScreenshotField screenshots={screenshots} />
      <CcField value={cc} onChange={setCc} />
      <DialogFooter>
        <PillButton onClick={form.close}>Cancel</PillButton>
        <PillButton type="submit" primary busy={form.sending} disabled={form.sending || !ready} data-testid="ticket-send">
          Send ticket
        </PillButton>
      </DialogFooter>
    </form>
  );
}

export function NewTicketDialog({ form }: { form: NewTicketForm }) {
  return (
    <Dialog open={form.open} onOpenChange={(next) => !next && form.close()}>
      <DialogContent className="max-w-lg">
        <TicketForm form={form} />
      </DialogContent>
    </Dialog>
  );
}
