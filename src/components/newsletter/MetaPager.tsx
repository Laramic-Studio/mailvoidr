import { TablePager } from '@/components/avara/TablePager';
import type { PageMeta } from '@/types/newsletter';

/** A TablePager fed by a newsletter list's page info. Hidden while everything fits on one page. */
export function MetaPager({ meta, busy, onChange, testId }: { meta: PageMeta; busy: boolean; onChange: (page: number) => void; testId: string }) {
  if (meta.last_page <= 1) return null;
  return <TablePager testId={testId} page={meta.current_page} lastPage={meta.last_page} perPage={meta.per_page} total={meta.total} busy={busy} onChange={onChange} />;
}
