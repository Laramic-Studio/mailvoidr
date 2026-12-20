import { MoreHorizontal } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import type { AudienceActions } from '@/hooks/useAudienceActions';
import { useCanEdit } from '@/hooks/useCanEdit';
import type { Audience } from '@/types/newsletter';

export function AudienceMenu({ audience, actions }: { audience: Audience; actions: AudienceActions }) {
  if (!useCanEdit()) return null;

  return (
    // React passes clicks inside the menu up to the row, which would open the audience.
    <div onClick={(event) => event.stopPropagation()}>
      <DropdownMenu>
        <DropdownMenuTrigger className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.08] hover:text-foreground" aria-label={`Actions for ${audience.name}`}>
          <MoreHorizontal className="h-4 w-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => actions.setRenaming(audience)}>Rename</DropdownMenuItem>
          <DropdownMenuItem onClick={() => void actions.exportCsv(audience)}>Export</DropdownMenuItem>
          <DropdownMenuItem onClick={() => actions.setDeleting(audience)} className="text-destructive">Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
