import { MoreHorizontal } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import type { WebhookActions } from '@/hooks/useWebhookActions';
import type { WebhookEndpoint } from '@/types';

export function EndpointMenu({ endpoint, actions, canDelete }: { endpoint: WebhookEndpoint; actions: WebhookActions; canDelete: boolean }) {
  const active = endpoint.status === 'active';

  return (
    // React passes clicks inside the menu up to the row, which would open the form.
    <div onClick={(event) => event.stopPropagation()}>
      <DropdownMenu>
        <DropdownMenuTrigger
          data-testid={`webhook-menu-${endpoint.id}`}
          aria-label={`Actions for ${endpoint.url}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.08] hover:text-foreground"
        >
          <MoreHorizontal className="h-4 w-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {active && <DropdownMenuItem onClick={() => void actions.test(endpoint)}>Send a test</DropdownMenuItem>}
          <DropdownMenuItem onClick={() => actions.setEditing(endpoint)}>Edit</DropdownMenuItem>
          <DropdownMenuItem onClick={() => void actions.toggle(endpoint)}>{active ? 'Pause' : 'Turn on'}</DropdownMenuItem>
          <DropdownMenuItem onClick={() => actions.setRotating(endpoint)}>New signing secret</DropdownMenuItem>
          {canDelete && (
            <DropdownMenuItem onClick={() => actions.setDeleting(endpoint)} className="text-destructive">
              Delete
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
