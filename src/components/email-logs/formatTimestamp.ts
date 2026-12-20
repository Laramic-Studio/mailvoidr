export function formatTimestamp(value: string | null | undefined): string {
  if (!value) return '—';
  return new Date(value).toLocaleString([], { dateStyle: 'short', timeStyle: 'medium' });
}
