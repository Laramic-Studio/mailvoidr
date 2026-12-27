export type TicketStatus = 'open' | 'in_progress' | 'answered' | 'resolved';
export type TicketTopic = 'problem' | 'question' | 'billing' | 'other';

export interface SupportTicket {
  id: string;
  topic: TicketTopic;
  subject: string;
  status: TicketStatus;
  last_message_at: string;
  created_at: string;
}

export interface SupportImage {
  id: string;
  name: string;
  /** Works without signing in, and stops working after a day or two. */
  url: string;
}

export interface SupportMessage {
  id: number;
  from_support: boolean;
  body: string;
  images: SupportImage[];
  created_at: string;
}

export interface SupportTicketDetail extends SupportTicket {
  /** People copied on every message. */
  cc: string[];
  messages: SupportMessage[];
}

export interface SupportTicketList {
  data: SupportTicket[];
  meta: { current_page: number; last_page: number; per_page: number; total: number };
}

export interface NewMessage {
  message: string;
  /** Email addresses with commas between them. Left out, the list stays as it was. */
  cc?: string;
  images: File[];
}

export interface NewTicket extends NewMessage {
  topic: TicketTopic;
  subject: string;
}
