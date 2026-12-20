import { useState } from 'react';
import { usePlanFeature } from '@/hooks/useBilling';
import { useCanEdit } from '@/hooks/useCanEdit';
import { useTemplateMarketplaceMutations } from '@/hooks/useTemplateMarketplace';
import { report } from '@/lib/report';
import type { TemplateMarketplaceItem } from '@/types';

/** Previewing a public template and copying it to the workspace. */
export function useMarketplaceActions(items: TemplateMarketplaceItem[]) {
  const { addToLibrary } = useTemplateMarketplaceMutations();
  const [previewing, setPreviewing] = useState<TemplateMarketplaceItem | null>(null);

  return {
    canEdit: useCanEdit(),
    /** Whether the plan lets templates be copied. Browsing is open to everyone. */
    included: usePlanFeature('marketplace'),
    // The list's own copy, so "In your templates" shows as soon as it is added.
    previewing: previewing && (items.find((item) => item.id === previewing.id) ?? previewing),
    setPreviewing,
    addingId: addToLibrary.isPending ? addToLibrary.variables : null,
    add: (item: TemplateMarketplaceItem) =>
      report(() => addToLibrary.mutateAsync(item.id), 'Template added.', 'Could not add this template.'),
  };
}

export type MarketplaceActions = ReturnType<typeof useMarketplaceActions>;
