import { api } from '@/lib/api';
import type { NewMessage, NewTicket, SupportTicketDetail, SupportTicketList } from '@/types/support';

export interface TicketResult {
  ticket: SupportTicketDetail;
  message: string;
}

const MULTIPART = { headers: { 'Content-Type': 'multipart/form-data' } };

function toForm({ images, ...fields }: NewMessage | NewTicket): FormData {
  const form = new FormData();
  Object.entries(fields).forEach(([name, value]) => value !== undefined && form.append(name, value));
  images.forEach((image) => form.append('images[]', image));
  return form;
}

export async function fetchTickets(page: number): Promise<SupportTicketList> {
  const { data } = await api.get<SupportTicketList>('/support/tickets', { params: { page } });
  return data;
}

export async function fetchTicket(id: string): Promise<SupportTicketDetail> {
  const { data } = await api.get<{ ticket: SupportTicketDetail }>(`/support/tickets/${id}`);
  return data.ticket;
}

export async function createTicket(payload: NewTicket): Promise<TicketResult> {
  const { data } = await api.post<TicketResult>('/support/tickets', toForm(payload), MULTIPART);
  return data;
}

export async function replyToTicket(id: string, message: NewMessage): Promise<TicketResult> {
  const { data } = await api.post<TicketResult>(`/support/tickets/${id}/messages`, toForm(message), MULTIPART);
  return data;
}

export async function resolveTicket(id: string): Promise<TicketResult> {
  const { data } = await api.post<TicketResult>(`/support/tickets/${id}/resolve`);
  return data;
}
