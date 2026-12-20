import { Plus, ChevronsUpDown, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  useWorkspaceMutations,
  useWorkspaces,
} from '@/hooks/useWorkspaces';
import { WorkspaceAvatar } from '@/components/BoringAvatar';
import { FOCUS } from '@/components/avara/styles';
import { currentSection, enterWorkspace } from '@/lib/enter-workspace';
import { toastError } from '@/lib/toast';
import { cn } from '@/lib/utils';
import { WorkspaceList, WorkspaceMeta } from './WorkspaceList';

interface WorkspaceSwitcherProps {
  expanded?: boolean;
}

export function WorkspaceSwitcher({ expanded = false }: WorkspaceSwitcherProps) {
  const nav = useNavigate();
  const {
    workspaces,
    currentWorkspace,
    activeWorkspaceId,
    data,
    isLoading,
    isError,
    refetch,
  } = useWorkspaces();
  const workspaceQuota = data?.meta?.owned_workspaces;
  const quotaLoaded = !isLoading && Boolean(data);
  const createBlocked = quotaLoaded && workspaceQuota?.can_create === false;
  const workspaceBlockedReason = workspaceQuota?.blocked_reason
    ?? 'You cannot create another workspace on your current plan.';
  const { switchWorkspace } = useWorkspaceMutations();
  const active = currentWorkspace;
  const activeLabel = active?.name ?? (activeWorkspaceId ? 'Workspace' : null);

  async function handleSwitch(workspaceId: string) {
    if (workspaceId === active?.id) return;

    try {
      await switchWorkspace.mutateAsync(workspaceId);
      enterWorkspace(workspaceId, currentSection());
    } catch (err) {
      toastError(err, 'Could not switch workspace');
    }
  }

  function handleCreateWorkspace() {
    if (createBlocked) {
      toastError(null, workspaceBlockedReason);
      return;
    }

    nav('/workspaces');
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          data-testid="workspace-switcher"
          title={expanded ? undefined : activeLabel ?? undefined}
          className={cn(
            'group flex h-12 w-full min-w-0 items-center gap-2.5 rounded-full px-1 text-left transition-colors duration-300 hover:bg-foreground/[0.05]',
            expanded && 'pr-3',
            FOCUS,
          )}
        >
          {active && !isLoading ? (
            <WorkspaceAvatar seed={active.id} size={32} className="rounded-full" />
          ) : (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-foreground/[0.06] text-[10px] text-muted-foreground">
              {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : '—'}
            </div>
          )}

          {!expanded ? null : (
            <>
              <div className="min-w-0 flex-1">
                {isLoading ? (
                  <p className="truncate text-[13px] font-medium text-muted-foreground">Loading workspaces…</p>
                ) : active ? (
                  <WorkspaceMeta workspace={active} />
                ) : isError ? (
                  <p className="truncate text-[13px] font-medium text-destructive">Could not load workspaces</p>
                ) : (
                  <p className="truncate text-[13px] font-medium text-muted-foreground">Select workspace</p>
                )}
              </div>
              <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted-foreground opacity-60 group-hover:opacity-100" />
            </>
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        className="w-[260px]"
        align="start"
        side={expanded ? 'bottom' : 'right'}
        sideOffset={8}
      >
        <DropdownMenuLabel className="text-[12px] font-normal text-muted-foreground">Workspaces</DropdownMenuLabel>
        <WorkspaceList
          workspaces={workspaces}
          activeId={active?.id}
          isLoading={isLoading}
          isError={isError}
          onRetry={() => void refetch()}
          onSelect={(id) => void handleSwitch(id)}
        />
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => handleCreateWorkspace()}
          className={cn('gap-2', createBlocked && 'opacity-60')}
          title={createBlocked ? workspaceBlockedReason : undefined}
        >
          <Plus className="h-3.5 w-3.5" />
          New workspace
        </DropdownMenuItem>
     
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
