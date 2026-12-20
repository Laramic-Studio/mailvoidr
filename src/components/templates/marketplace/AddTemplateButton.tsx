import { Check, Plus } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { PillLink } from '@/components/avara/PillLink';
import type { MarketplaceActions } from '@/hooks/useMarketplaceActions';
import type { TemplateMarketplaceItem } from '@/types';

/** Copies the template to the workspace, or says why that is not needed or not possible. */
export function AddTemplateButton({ item, actions, primary }: { item: TemplateMarketplaceItem; actions: MarketplaceActions; primary?: boolean }) {
  if (item.is_own) return <PillLink to={`/dashboard/templates/${item.id}`}>Open</PillLink>;
  if (item.in_library) {
    return (
      <span className="inline-flex h-9 shrink-0 items-center gap-1.5 px-2 text-[13px] text-muted-foreground">
        <Check className="h-3.5 w-3.5 text-primary" /> Added
      </span>
    );
  }
  if (!actions.canEdit) return null;
  if (!actions.included) return <PillLink to="/dashboard/billing">Upgrade</PillLink>;

  return (
    <PillButton
      icon={Plus}
      primary={primary}
      busy={actions.addingId === item.id}
      disabled={actions.addingId !== null}
      aria-label={`Add ${item.name} to your templates`}
      data-testid={`marketplace-add-${item.id}`}
      onClick={() => void actions.add(item)}
    >
      Add
    </PillButton>
  );
}
