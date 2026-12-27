import type { StatusTone } from '@/components/StatusBadge';
import type { TicketStatus, TicketTopic } from '@/types/support';

export const SUPPORT_PATH = '/dashboard/support';

export const TICKET_STATUS: Record<TicketStatus, { label: string; tone: StatusTone }> = {
  open: { label: 'Sent', tone: 'neutral' },
  in_progress: { label: 'Received, we’re on it', tone: 'info' },
  answered: { label: 'We replied', tone: 'warn' },
  resolved: { label: 'Solved', tone: 'success' },
};

export const TICKET_TOPICS: { value: TicketTopic; label: string }[] = [
  { value: 'problem', label: 'Something isn’t working' },
  { value: 'question', label: 'A question' },
  { value: 'billing', label: 'Billing' },
  { value: 'other', label: 'Something else' },
];

export const topicLabel = (topic: TicketTopic) => TICKET_TOPICS.find(({ value }) => value === topic)?.label ?? topic;

/** Opens the new ticket form, with the subject filled in when we already know what went wrong. */
export const newTicketPath = (subject = '') => `${SUPPORT_PATH}?${new URLSearchParams({ new: '1', ...(subject && { subject }) })}`;
