import type { WebhookEventOption } from '@/types';

/** An endpoint with this gets every event, also ones added later. */
export const EVERY_EVENT = '*';

const GROUPS = [
  { prefix: 'email', label: 'Emails' },
  { prefix: 'subscriber', label: 'Subscribers' },
  { prefix: 'campaign', label: 'Campaigns' },
];

export interface EventGroup {
  prefix: string;
  label: string;
  events: WebhookEventOption[];
}

const prefixOf = (key: string) => key.split('.')[0];

/** Events sorted under Emails, Subscribers and Campaigns. Any new kind goes under Other. */
export function groupEvents(events: WebhookEventOption[]): EventGroup[] {
  const known = GROUPS.map((group) => ({ ...group, events: events.filter((event) => prefixOf(event.key) === group.prefix) }));
  const rest = events.filter((event) => !GROUPS.some((group) => group.prefix === prefixOf(event.key)));
  return [...known, { prefix: 'other', label: 'Other', events: rest }].filter((group) => group.events.length > 0);
}

/** "Every event", "email.sent" or "email.sent and 3 more". */
export function summariseEvents(events: string[]): string {
  if (events.includes(EVERY_EVENT)) return 'Every event';
  if (events.length < 2) return events[0] ?? 'None';
  return `${events[0]} and ${events.length - 1} more`;
}

/** Adds the keys, or takes them away. */
export function setEvents(current: string[], keys: string[], on: boolean): string[] {
  const rest = current.filter((key) => !keys.includes(key));
  return on ? [...rest, ...keys] : rest;
}

/** The event a test sends: one the endpoint listens to. */
export const testEventFor = (events: string[]): string | undefined => (events.includes(EVERY_EVENT) ? 'email.delivered' : events[0]);
