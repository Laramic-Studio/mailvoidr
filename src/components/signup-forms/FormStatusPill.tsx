import { StatusPill } from '@/components/avara/StatusPill';

/** The server calls a form that takes no signups a draft, but it only gets there by being paused. */
export function FormStatusPill({ status }: { status: string }) {
  return status === 'active' ? <StatusPill status="active" label="Active" tone="success" /> : <StatusPill status="paused" label="Paused" tone="warn" />;
}
