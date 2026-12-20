import { useState } from 'react';
import { Laptop, Smartphone } from 'lucide-react';
import { PillTabs } from '@/components/avara/PillTabs';
import { QueryErrorState } from '@/components/QueryErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { useSandboxMessage } from '@/hooks/useSandbox';
import type { EmailAnalysis, EmailMessageSummary } from '@/types';
import { MessageBody, type MessageTab } from './MessageBody';
import { MessageHeader } from './MessageHeader';
import type { PreviewWidth } from './MessagePreview';

const WIDTHS = [
  { value: 'desktop', label: '', ariaLabel: 'Desktop width', icon: <Laptop className="h-3.5 w-3.5" /> },
  { value: 'mobile', label: '', ariaLabel: 'Phone width', icon: <Smartphone className="h-3.5 w-3.5" /> },
];

/** The checks carry their result in the tab, so a problem shows without opening it. */
function tabsFor(analysis?: EmailAnalysis | null) {
  const done = analysis?.status === 'completed' ? analysis : null;
  return [
    { value: 'html', label: 'Preview' },
    { value: 'spam', label: done?.spam_score != null ? `Spam score ${done.spam_score}` : 'Spam score' },
    { value: 'html-check', label: done?.html_support_score != null ? `App support ${done.html_support_score}%` : 'App support' },
    { value: 'html-source', label: 'HTML' },
    { value: 'text', label: 'Text' },
    { value: 'headers', label: 'Headers' },
    { value: 'raw', label: 'Raw' },
  ];
}

/** The open email: header, tabs, and the tab's content. */
export function MessageView({ summary, onBack }: { summary: EmailMessageSummary; onBack: () => void }) {
  const [tab, setTab] = useState<MessageTab>('html');
  const [width, setWidth] = useState<PreviewWidth>('desktop');
  const { data: message, isError, error, refetch, isFetching } = useSandboxMessage(summary.id);

  return (
    <>
      <MessageHeader summary={summary} full={message} onBack={onBack} />
      <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
        <div className="min-w-0">
          <PillTabs testId="inbox-detail-tab" label="Show" items={tabsFor(message?.analysis)} value={tab} onChange={(value) => setTab(value as MessageTab)} />
        </div>
        {tab === 'html' && message?.html_body && (
          <div className="hidden shrink-0 sm:block">
            <PillTabs testId="inbox-width" label="Preview width" items={WIDTHS} value={width} onChange={(value) => setWidth(value as PreviewWidth)} />
          </div>
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 [scrollbar-width:thin] sm:px-5 sm:pb-5">
        {isError ? (
          <QueryErrorState error={error} subject="this email" onRetry={() => void refetch()} retrying={isFetching} />
        ) : message ? (
          <MessageBody message={message} tab={tab} width={width} />
        ) : (
          <Skeleton className="h-full min-h-64 w-full rounded-[1.25rem]" />
        )}
      </div>
    </>
  );
}
