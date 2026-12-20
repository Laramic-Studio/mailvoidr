import { renderTemplatePreview, variablesToRecord } from '@/lib/templates/editor';
import type { TemplateMarketplaceItem } from '@/types';

export const MARKETPLACE_CATEGORIES = [
  { value: 'all', label: 'All' },
  { value: 'transactional', label: 'Transactional' },
  { value: 'marketing', label: 'Marketing' },
];

/** The email with the author's example values filled in. */
export function marketplacePreview(item: TemplateMarketplaceItem) {
  const version = item.current_version;
  return renderTemplatePreview(
    version?.subject ?? item.subject ?? '',
    version?.html_body ?? null,
    variablesToRecord(version?.variables ?? item.variables),
  );
}

/** "Ada Lovelace · Added 124 times" */
export function marketplaceByline(item: TemplateMarketplaceItem): string {
  const count = item.installs_count ?? 0;
  const added = count > 0 ? `Added ${count === 1 ? 'once' : `${count.toLocaleString()} times`}` : null;
  return [item.is_own ? 'Your workspace' : item.author?.name, added].filter(Boolean).join(' · ');
}
