import { useState } from 'react';
import { Laptop, Smartphone } from 'lucide-react';
import { PillTabs } from '@/components/avara/PillTabs';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { QueryErrorState } from '@/components/QueryErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { useSandboxMessage } from '@/hooks/useSandbox';
import type { EmailAnalysis, EmailMessageSummary } from '@/types';
import { MessageBody, type MessageTab } from './MessageBody';
import { MessageHeader } from './MessageHeader';
import { MessagePreview, type PreviewWidth } from './MessagePreview';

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
  const [previewOpen, setPreviewOpen] = useState(false);
  const { data: message, isError, error, refetch, isFetching } = useSandboxMessage(summary.id);

  return (
    <>
      <MessageHeader summary={summary} full={message} onBack={onBack} onOpenPreview={() => setPreviewOpen(true)} />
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
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent
          data-testid="inbox-preview-popup"
          className="flex flex-col h-[calc(100dvh-3rem)] max-h-[92dvh] w-[calc(100vw-3rem)] max-w-[1440px] gap-0 overflow-hidden p-0 sm:inset-y-6 sm:my-0 sm:w-[calc(100%-3rem)]"
        >
          <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
            <header className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 pr-16 shrink-0">
              <div className="min-w-0">
                <DialogTitle className="truncate text-[14px]">{summary.subject || 'No subject'}</DialogTitle>
                <DialogDescription className="mt-1 truncate text-[11.5px]">
                  From {summary.from} · To {summary.to}
                </DialogDescription>
              </div>
              <PillTabs
                testId="inbox-preview-width"
                label="Preview width"
                items={WIDTHS}
                value={width}
                onChange={(value) => setWidth(value as PreviewWidth)}
              />
            </header>
            <div className="flex-1 min-h-0 p-3 overflow-auto bg-background sm:p-5 ">
              {message ? (
                <MessagePreview message={message} width={width} />
              ) : (
                <Skeleton className="h-full min-h-[560px] w-full rounded-[1.25rem]" />
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
