import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { IconAction } from '@/components/avara/IconAction';
import { PillTabs } from '@/components/avara/PillTabs';
import { SearchField } from '@/components/avara/SearchField';
import { StatusPill } from '@/components/avara/StatusPill';
import { TRAY } from '@/components/avara/styles';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { EmptyState, EmptyStateButton } from '@/components/EmptyState';
import { CodePanel } from '@/components/avara/CodePanel';
import { HtmlCheckPanel, SpamPanel } from '@/components/email/EmailAnalysisPanels';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { formatVirtualEmailTtl } from '@/constants/virtual-emails';
import { useAuth } from '@/hooks/useAuth';
import {
  useVirtualEmail,
  useVirtualEmailMessage,
  useVirtualEmailMessageMutations,
  useVirtualEmailMessageRaw,
  useVirtualEmailMessages,
  useVirtualEmailMutations,
} from '@/hooks/useVirtualEmails';
import { useVirtualEmailRealtime } from '@/hooks/useVirtualEmailRealtime';
import { downloadAttachment } from '@/lib/api/virtual-emails';
import { toastError, toastSuccess } from '@/lib/toast';
import type { EmailMessage, EmailMessageSummary } from '@/types';
import { MessageRow } from '@/components/inbox/MessageRow';
import {
  ArrowLeft,
  Copy,
  Trash2,
  RefreshCw,
  Paperclip,
  Loader2,
  Inbox as InboxIcon,
  Laptop,
  Smartphone,
} from 'lucide-react';
import { MessageHeader } from '@/components/inbox/MessageHeader';
import { MessagePreview, PlainText } from '@/components/inbox/MessagePreview';

const DETAIL_TABS = [
  { id: 'html', label: 'HTML' },
  { id: 'html-source', label: 'HTML Source' },
  { id: 'text', label: 'Text' },
  { id: 'raw', label: 'Raw' },
  { id: 'spam', label: 'Spam Analysis' },
  { id: 'html-check', label: 'HTML Check' },
  { id: 'headers', label: 'Tech Info' },
  { id: 'attachments', label: 'Attachments' },
] as const;

type DetailTab = (typeof DETAIL_TABS)[number]['id'];
type PreviewMode = 'desktop' | 'mobile';

const WIDTHS = [
  { value: 'desktop', label: '', ariaLabel: 'Desktop width', icon: <Laptop className="h-3.5 w-3.5" /> },
  { value: 'mobile', label: '', ariaLabel: 'Phone width', icon: <Smartphone className="h-3.5 w-3.5" /> },
];

export default function VirtualEmailDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const virtualEmailId = id ?? '';

  const [detailTab, setDetailTab] = useState<DetailTab>('html');
  const [previewMode, setPreviewMode] = useState<PreviewMode>('desktop');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [messageSearch, setMessageSearch] = useState('');
  const [messageSearchInput, setMessageSearchInput] = useState('');
  const [mobilePane, setMobilePane] = useState<'list' | 'detail'>('list');
  const [deleteAddressOpen, setDeleteAddressOpen] = useState(false);
  const [deleteMessageOpen, setDeleteMessageOpen] = useState(false);

  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [selectedSummary, setSelectedSummary] = useState<EmailMessageSummary | null>(null);
  const selectedIdRef = useRef(selectedMessageId);
  selectedIdRef.current = selectedMessageId;

  const {
    data: inboxData,
    isLoading: inboxLoading,
    isError: inboxError,
    refetch: refetchInbox,
  } = useVirtualEmail(virtualEmailId);
  const {
    data: messagesData,
    isLoading: messagesLoading,
    isFetching: messagesFetching,
    refetch: refetchMessages,
  } = useVirtualEmailMessages(virtualEmailId, messageSearch);
  const {
    data: message,
    isLoading: messageLoading,
    isError: messageError,
    refetch: refetchMessage,
  } = useVirtualEmailMessage(virtualEmailId, selectedMessageId ?? undefined);
  const { data: rawSource, isLoading: rawLoading } = useVirtualEmailMessageRaw(
    virtualEmailId,
    selectedMessageId ?? undefined,
    detailTab === 'raw',
  );

  const { remove: deleteInbox } = useVirtualEmailMutations();
  const { remove: deleteMessage } = useVirtualEmailMessageMutations(virtualEmailId);

  const inbox = inboxData?.virtual_email;
  const messages = messagesData?.data ?? [];
  const handleRealtimeMessage = useCallback(() => {
    if (!selectedIdRef.current) {
      setMobilePane('list');
    }
  }, []);

  useVirtualEmailRealtime({
    userId: user?.id,
    virtualEmailId,
    enabled: Boolean(inbox && user?.onboarding_completed),
    onNewMessage: handleRealtimeMessage,
  });

  useEffect(() => {
    if (messages.length === 0) {
      setSelectedMessageId(null);
      setSelectedSummary(null);
      setMobilePane('list');
      return;
    }

    const currentId = selectedIdRef.current;
    if (currentId && messages.some((m) => m.id === currentId)) {
      setSelectedSummary((prev) => messages.find((m) => m.id === currentId) ?? prev);
      return;
    }

    const summary = messages[0] ?? null;
    setSelectedMessageId(summary?.id ?? null);
    setSelectedSummary(summary);
  }, [messages]);

  async function copyAddress() {
    if (!inbox?.email_address) return;
    await navigator.clipboard.writeText(inbox.email_address);
    toastSuccess('Address copied.');
  }

  async function handleRefresh() {
    await Promise.all([refetchInbox(), refetchMessages(), refetchMessage()]);
  }

  async function handleDeleteVirtualEmail() {
    if (!virtualEmailId) return;

    try {
      await deleteInbox.mutateAsync(virtualEmailId);
      toastSuccess('Virtual email deleted.');
      nav('/dashboard/virtual-emails');
    } catch (err) {
      toastError(err, 'Could not delete virtual email');
    }
  }

  async function handleDeleteMessage() {
    if (!selectedMessageId) return;

    const deletedId = selectedMessageId;
    const remaining = messages.filter((m) => m.id !== deletedId);
    const nextSummary = remaining[0] ?? null;

    try {
      await deleteMessage.mutateAsync(deletedId);
      toastSuccess('Message deleted.');
      setSelectedMessageId(nextSummary?.id ?? null);
      setSelectedSummary(nextSummary);
      if (!nextSummary) setMobilePane('list');
    } catch (err) {
      toastError(err, 'Could not delete message');
    }
  }

  async function handleDownloadAttachment(attachmentId: string, filename: string) {
    try {
      await downloadAttachment(attachmentId, filename);
    } catch (err) {
      toastError(err, 'Could not download attachment');
    }
  }

  function handleSelectMessage(summary: EmailMessageSummary) {
    setSelectedSummary(summary);
    setSelectedMessageId(summary.id);
    setMobilePane('detail');
  }

  if (inboxLoading) {
    return (
      <DashboardLayout flush>
        <div className="flex flex-1 items-center justify-center text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  if (inboxError || !inbox) {
    return (
      <DashboardLayout>
        <div className="py-16 text-center">
          <h1 className="text-lg font-medium">Virtual email not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This address may have been deleted or you don&apos;t have access.
          </p>
          <Link
            to="/dashboard/virtual-emails"
            className="mt-4 inline-block text-sm text-primary hover:underline"
          >
            Back to virtual emails
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const displayMessage: EmailMessage | EmailMessageSummary | null = message ?? selectedSummary;
  const analysis = message?.analysis;
  const unreadCount = messages.filter((m) => !m.is_read).length;
  const displayTitle = inbox.label || inbox.email_address;

  return (
    <DashboardLayout flush>
      <div className="flex min-h-0 flex-1 flex-col gap-4 p-3 lg:p-4">
        <header className={`${TRAY} flex shrink-0 flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-5`}>
          <div className="flex min-w-0 items-center gap-3">
            <IconAction icon={ArrowLeft} label="Back to virtual emails" onClick={() => nav('/dashboard/virtual-emails')} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-[14px] font-medium tracking-tight">{displayTitle}</h1>
                <StatusPill status={inbox.is_expired ? 'expired' : inbox.is_active ? 'active' : 'paused'} label={inbox.is_expired ? 'Expired' : inbox.is_active ? 'Active' : 'Paused'} />
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-muted-foreground">
                <span className="break-all font-mono">{inbox.email_address}</span>
                <span className="hidden text-border sm:inline">·</span>
                <span className="font-mono">TTL {formatVirtualEmailTtl(inbox.expires_at, inbox.is_expired)}</span>
              </div>
            </div>
          </div>
          <div className="ml-auto flex shrink-0 items-center">
            <IconAction icon={Copy} label="Copy address" onClick={() => void copyAddress()} />
            <IconAction
              icon={Trash2}
              label="Delete address"
              data-testid="virtual-email-delete"
              className="hover:text-destructive"
              onClick={() => setDeleteAddressOpen(true)}
            />
          </div>
        </header>

      <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[20rem_minmax(0,1fr)] xl:grid-cols-[22rem_minmax(0,1fr)]">
          <aside
            className={`${TRAY} min-h-0 flex-col overflow-hidden ${
              mobilePane === 'detail' ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <div className="space-y-3 border-b border-border px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">Messages</span>
                  <span className="font-mono text-[11px] text-muted-foreground">{inbox.messages_count.toLocaleString()}</span>
                  {unreadCount > 0 && <StatusPill status="unread" label={`${unreadCount} unread`} tone="info" />}
                </div>
                <div className="flex items-center gap-0.5">
                  <IconAction icon={RefreshCw} label="Refresh" busy={messagesFetching} disabled={messagesFetching} onClick={() => void handleRefresh()} />
                  {selectedMessageId && (
                    <IconAction icon={Trash2} label="Delete message" data-testid="message-delete" className="hover:text-destructive" onClick={() => setDeleteMessageOpen(true)} />
                  )}
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setMessageSearch(messageSearchInput.trim());
                }}
              >
                <SearchField value={messageSearchInput} onChange={setMessageSearchInput} placeholder="Search messages" />
              </form>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
              {messagesLoading ? (
                <div className="flex items-center justify-center py-12 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                    <InboxIcon className="h-5 w-5 text-muted-foreground/50" />
                  </div>
                  <p className="text-xs text-muted-foreground">No messages yet</p>
                  <p className="mt-1 text-xs text-muted-foreground/60">
                    Send mail to{' '}
                    <span className="font-mono text-foreground">{inbox.email_address}</span>
                  </p>
                </div>
              ) : (
                <ul className="space-y-0.5 px-2 pb-2">
                  {messages.map((m) => {
                    return (
                      <li key={m.id}>
                        <MessageRow message={m} open={m.id === selectedMessageId} onOpen={() => handleSelectMessage(m)} />
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </aside>

          <section
            className={`${TRAY} min-h-0 min-w-0 flex-col overflow-hidden ${
              mobilePane === 'list' ? 'hidden lg:flex' : 'flex'
            }`}
          >
            {!selectedMessageId || !displayMessage ? (
              messages.length === 0 && !messagesLoading && inbox ? (
                <EmptyState
                  art="inbox"
                  testId="virtual-email-waiting"
                  className="flex flex-1 flex-col justify-center"
                  title="Waiting for your first message"
                  description={
                    <>
                      Send an email to{' '}
                      <span className="font-mono text-foreground">{inbox.email_address}</span> and it will show up
                      here as soon as it arrives.
                    </>
                  }
                  action={
                    <EmptyStateButton variant="secondary" icon={Copy} onClick={copyAddress} testId="virtual-email-copy-address">
                      Copy address
                    </EmptyStateButton>
                  }
                />
              ) : (
                <div className="flex flex-1 items-center justify-center p-8 text-sm text-muted-foreground">
                  Choose a message from the sidebar to inspect its rendered HTML, plain text, and raw
                  source.
                </div>
              )
            ) : (
              <>
                <MessageHeader
                  summary={displayMessage}
                  full={message}
                  onBack={() => setMobilePane('list')}
                  onOpenPreview={() => setPreviewOpen(true)}
                />
                <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
                  <div className="min-w-0 flex-1 overflow-hidden">
                    <PillTabs
                      testId="virtual-email-detail-tab"
                      label="Show"
                      items={DETAIL_TABS.map((item) => ({
                        value: item.id,
                        label: item.id === 'html-check' && (analysis?.html_issues_count ?? 0) > 0
                          ? `${item.label} (${analysis?.html_issues_count})`
                          : item.id === 'attachments' && 'attachments_count' in displayMessage && displayMessage.attachments_count > 0
                            ? `${item.label} (${displayMessage.attachments_count})`
                            : item.label,
                      }))}
                      value={detailTab}
                      onChange={(value) => setDetailTab(value as DetailTab)}
                    />
                  </div>
                  {detailTab === 'html' && message?.html_body && (
                    <div className="hidden shrink-0 sm:block">
                      <PillTabs
                        testId="virtual-email-preview-width"
                        label="Preview width"
                        items={WIDTHS}
                        value={previewMode}
                        onChange={(value) => setPreviewMode(value as PreviewMode)}
                      />
                    </div>
                  )}
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto">
                  {messageLoading && !message && !messageError ? (
                    <div className="flex items-center justify-center py-16 text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </div>
                  ) : messageError ? (
                    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                      <p className="text-sm text-muted-foreground">Could not load this message.</p>
                      <button
                        type="button"
                        onClick={() => refetchMessage()}
                        className="rounded-full border border-border px-3 py-1.5 text-[13px] hover:bg-accent"
                      >
                        Retry
                      </button>
                    </div>
                  ) : (
                    <>
                      {detailTab === 'html' && (
                        <div className="min-h-full p-3 sm:p-5">
                          {message && <MessagePreview message={message} width={previewMode} />}
                        </div>
                      )}

                      {detailTab === 'html-source' && (
                        <div className="p-4">
                          <CodePanel
                            language="html"
                            code={message?.html_body || '<!-- No HTML body -->'}
                            filename="email.html"
                          />
                        </div>
                      )}

                      {detailTab === 'text' && (
                        <div className="p-4">
                          <PlainText text={message?.text_body} empty="No text content was stored." />
                        </div>
                      )}

                      {detailTab === 'raw' && (
                        <div className="p-4">
                          {rawLoading ? (
                            <div className="flex justify-center py-12">
                              <Loader2 className="h-4 w-4 animate-spin" />
                            </div>
                          ) : (
                            <CodePanel language="text" code={rawSource || '(empty)'} filename="raw-email.txt" />
                          )}
                        </div>
                      )}

                      {detailTab === 'spam' && <SpamPanel analysis={analysis} />}
                      {detailTab === 'html-check' && <HtmlCheckPanel analysis={analysis} />}

                      {detailTab === 'headers' && (
                        <div className="p-4">
                          {message?.headers && message.headers.length > 0 ? (
                            <table className="w-full font-mono text-[12.5px]">
                              <tbody>
                                {message.headers.map((header) => (
                                  <tr
                                    key={`${header.key}-${header.value}`}
                                    className="border-b border-border last:border-0"
                                  >
                                    <td className="w-44 whitespace-nowrap py-2 pr-4 align-top text-muted-foreground">
                                      {header.key}
                                    </td>
                                    <td className="break-all py-2">{header.value}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          ) : (
                            <p className="py-8 text-center text-sm text-muted-foreground">
                              No headers stored.
                            </p>
                          )}
                        </div>
                      )}

                      {detailTab === 'attachments' && (
                        <div className="p-6">
                          {message?.attachments && message.attachments.length > 0 ? (
                            <div className="space-y-3">
                              {message.attachments.map((attachment) => (
                                <div
                                  key={attachment.id}
                                  className="flex items-center gap-3 border border-border bg-background p-4"
                                >
                                  <div className="inline-flex h-10 w-10 items-center justify-center rounded bg-muted">
                                    <Paperclip className="h-4 w-4 text-muted-foreground" />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="truncate text-sm font-medium">
                                      {attachment.filename}
                                    </div>
                                    <div className="font-mono text-[11.5px] text-muted-foreground">
                                      {attachment.content_type} · {attachment.formatted_size}
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleDownloadAttachment(attachment.id, attachment.filename)
                                    }
                                    className="rounded border border-border px-2.5 py-1 text-[12px] hover:bg-accent"
                                  >
                                    Download
                                  </button>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="py-12 text-center text-sm text-muted-foreground">
                              No attachments in this message.
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      </div>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent
          data-testid="virtual-email-preview-popup"
          className="flex flex-col h-[calc(100dvh-3rem)] max-h-[92dvh] w-[calc(100vw-3rem)] max-w-[1440px] gap-0 overflow-hidden p-0 sm:inset-y-6 sm:my-0 sm:w-[calc(100%-3rem)]"
        >
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 px-5 py-4 pr-16">
              <div className="min-w-0">
                <DialogTitle className="truncate text-[14px]">{displayMessage?.subject || 'No subject'}</DialogTitle>
                <DialogDescription className="mt-1 truncate text-[11.5px]">
                  From {displayMessage?.from} · To {displayMessage?.to ?? inbox.email_address}
                </DialogDescription>
              </div>
              <PillTabs
                testId="virtual-email-popup-width"
                label="Preview width"
                items={WIDTHS}
                value={previewMode}
                onChange={(value) => setPreviewMode(value as PreviewMode)}
              />
            </header>
            <div className="min-h-0 flex-1 overflow-auto bg-background p-3 sm:p-5">
              {message ? <MessagePreview message={message} width={previewMode} /> : <Loader2 className="mx-auto mt-10 h-4 w-4 animate-spin text-muted-foreground" />}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteAddressOpen}
        onClose={() => setDeleteAddressOpen(false)}
        title="Delete virtual email?"
        description={
          <>
            This permanently deletes <span className="text-foreground">{inbox.email_address}</span> and all captured messages.
          </>
        }
        confirmLabel="Delete address"
        pending={deleteInbox.isPending}
        onConfirm={() => {
          setDeleteAddressOpen(false);
          void handleDeleteVirtualEmail();
        }}
      />
      <ConfirmDialog
        open={deleteMessageOpen}
        onClose={() => setDeleteMessageOpen(false)}
        title="Delete this message?"
        description="You can’t get it back."
        confirmLabel="Delete message"
        onConfirm={() => {
          setDeleteMessageOpen(false);
          void handleDeleteMessage();
        }}
      />
    </DashboardLayout>
  );
}
