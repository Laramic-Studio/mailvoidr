import { ArrowLeft, Maximize2, Paperclip } from 'lucide-react';
import { IconAction } from '@/components/avara/IconAction';
import { PillButton } from '@/components/avara/PillButton';
import { UserAvatar } from '@/components/BoringAvatar';
import { downloadAttachment } from '@/lib/api/virtual-emails';
import { parseEmailAddress } from '@/lib/email-utils';
import { toastError } from '@/lib/toast';
import type { EmailAttachment, EmailMessage, EmailMessageSummary } from '@/types';

const sentAt = (value: string | null) => (value ? new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '');

function AttachmentButton({ file }: { file: EmailAttachment }) {
  const download = () => downloadAttachment(file.id, file.filename).catch((error) => toastError(error, 'Could not download this file.'));

  return (
    <PillButton icon={Paperclip} title={`Download ${file.filename}`} onClick={() => void download()} className="h-8 max-w-full px-3.5 text-[12.5px]">
      <span className="truncate">{file.filename}</span>
      <span className="shrink-0 text-muted-foreground">{file.formatted_size}</span>
    </PillButton>
  );
}

/** Who sent the open email, to whom, when, and its files. `full` arrives a moment after `summary`. */
export function MessageHeader({ summary, full, onBack, onOpenPreview }: { summary: EmailMessageSummary; full?: EmailMessage; onBack: () => void; onOpenPreview: () => void }) {
  const from = parseEmailAddress(summary.from);
  const copies = [
    ['Cc', full?.cc],
    ['Bcc', full?.bcc],
  ].filter(([, value]) => value);

  return (
    <header className="px-5 pt-5 sm:px-6">
      <PillButton icon={ArrowLeft} onClick={onBack} data-testid="inbox-back" className="mb-4 lg:hidden">
        Emails
      </PillButton>
      <div className="flex items-start gap-3">
        <h2 className="min-w-0 flex-1 text-xl font-medium tracking-tight [overflow-wrap:anywhere]">{summary.subject || 'No subject'}</h2>
        <IconAction
          icon={Maximize2}
          label="Open full-screen preview"
          data-testid="inbox-preview-expand"
          disabled={!full}
          onClick={onOpenPreview}
          className="-mt-1 text-foreground/70 hover:text-foreground"
        />
      </div>
      <div className="flex items-start gap-3 mt-4">
        <UserAvatar name={from.email || from.name} size={38} />
        <div className="min-w-0 flex-1 text-[13px] leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
          <p>
            <span className="text-[13.5px] font-medium text-foreground">{from.name}</span> {from.name !== from.email && from.email}
          </p>
          <p>To {summary.to}</p>
          {copies.map(([label, value]) => (
            <p key={label}>
              {label} {value}
            </p>
          ))}
        </div>
        <p className="shrink-0 text-right text-[12.5px] leading-relaxed tabular-nums text-muted-foreground">
          {sentAt(summary.created_at)}
          <span className="block">{full?.formatted_size}</span>
        </p>
      </div>
      {full?.attachments && full.attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-4">
          {full.attachments.map((file) => (
            <AttachmentButton key={file.id} file={file} />
          ))}
        </div>
      )}
    </header>
  );
}
