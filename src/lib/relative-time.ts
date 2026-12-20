/** "5 min ago" for today, then the date. */
export function formatRelativeTime(value: string | null | undefined, now = Date.now()): string {
  if (!value) return '—';
  const date = new Date(value);
  const minutes = Math.floor((now - date.getTime()) / 60_000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}
