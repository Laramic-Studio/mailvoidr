import { CodePanel } from '@/components/avara/CodePanel';
import { HtmlCheckPanel, SpamPanel } from '@/components/email/EmailAnalysisPanels';
import { QueryErrorState } from '@/components/QueryErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { useSandboxMessageRaw } from '@/hooks/useSandbox';
import type { EmailMessage } from '@/types';
import { MessagePreview, PlainText, type PreviewWidth } from './MessagePreview';

export type MessageTab = 'html' | 'html-source' | 'text' | 'raw' | 'spam' | 'html-check' | 'headers';

function RawSource({ id }: { id: string }) {
  const { data, isPending, isError, error, refetch, isFetching } = useSandboxMessageRaw(id, true);
  if (isError) return <QueryErrorState error={error} subject="the raw email" onRetry={() => void refetch()} retrying={isFetching} />;
  if (isPending) return <Skeleton className="h-64 w-full rounded-[1.25rem]" />;
  return <PlainText text={data} empty="No raw source was stored." />;
}

function Headers({ headers = [] }: { headers: EmailMessage['headers'] }) {
  if (headers.length === 0) return <PlainText empty="No headers were stored." />;
  return (
    <dl className="divide-y divide-foreground/[0.06] px-1 text-[13px]">
      {headers.map(({ key, value }, index) => (
        <div key={`${key}-${index}`} className="grid gap-x-4 gap-y-0.5 py-2.5 sm:grid-cols-[11rem_1fr]">
          <dt className="text-muted-foreground">{key}</dt>
          <dd className="font-code text-[12.5px] [overflow-wrap:anywhere]">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** What the chosen tab shows for an email. */
export function MessageBody({ message, tab, width }: { message: EmailMessage; tab: MessageTab; width: PreviewWidth }) {
  switch (tab) {
    case 'html':
      return <MessagePreview message={message} width={width} />;
    case 'html-source':
      return message.html_body ? <CodePanel code={message.html_body} language="html" filename="email.html" /> : <PlainText empty="This email has no HTML version." />;
    case 'text':
      return <PlainText text={message.text_body} empty="This email has no plain text version." />;
    case 'raw':
      return <RawSource id={message.id} />;
    case 'spam':
      return <SpamPanel analysis={message.analysis} />;
    case 'html-check':
      return <HtmlCheckPanel analysis={message.analysis} />;
    case 'headers':
      return <Headers headers={message.headers} />;
  }
}
