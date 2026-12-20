import { WELL } from '@/components/avara/styles';
import { EmailFrame } from '@/components/email/EmailFrame';
import { cn } from '@/lib/utils';
import type { EmailMessage } from '@/types';

export type PreviewWidth = 'desktop' | 'mobile';

/** The email as a reader sees it, at desktop or phone width. Without HTML it shows the plain text. */
export function MessagePreview({ message, width }: { message: EmailMessage; width: PreviewWidth }) {
  if (!message.html_body) return <PlainText text={message.text_body} empty="This email has no content." />;
  return <EmailFrame html={message.html_body} narrow={width === 'mobile'} />;
}

export function PlainText({ text, empty }: { text?: string | null; empty: string }) {
  if (!text) return <p className="py-14 text-center text-[13.5px] text-muted-foreground">{empty}</p>;
  return <pre className={cn('whitespace-pre-wrap rounded-[1.25rem] p-5 font-code text-[13px] leading-relaxed [overflow-wrap:anywhere]', WELL)}>{text}</pre>;
}
