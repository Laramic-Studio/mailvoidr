import { Check, Loader2 } from 'lucide-react';
import { WorkspaceAvatar } from '@/components/BoringAvatar';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import type { Workspace } from '@/types';

/** A workspace's name with its plan and region. */
export function WorkspaceMeta({ workspace }: { workspace: Workspace }) {
  const subtitle = [workspace.plan, workspace.region].filter(Boolean).join(' · ')
    || workspace.role;

  return (
    <>
      <p className="truncate text-[13px] font-medium leading-tight capitalize">{workspace.name}</p>
      {subtitle && (
        <p className="truncate mt-0.5 text-[12px] capitalize leading-tight text-muted-foreground">
          {subtitle}
        </p>
      )}
    </>
  );
}

interface WorkspaceListProps {
  workspaces: Workspace[];
  activeId?: string;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onSelect: (id: string) => void;
}

/** The workspaces to switch between, inside the switcher's menu. */
export function WorkspaceList({ workspaces, activeId, isLoading, isError, onRetry, onSelect }: WorkspaceListProps) {
  if (isLoading) {
    return (
      <p className="flex items-center gap-2 px-3 py-3 text-[13px] text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        Loading workspaces…
      </p>
    );
  }
  if (isError) {
    return (
      <div className="space-y-2 px-3 py-3 text-[13px]">
        <p className="text-destructive">Could not load workspaces.</p>
        <button type="button" onClick={onRetry} className="text-primary hover:underline">
          Try again
        </button>
      </div>
    );
  }
  if (workspaces.length === 0) return <p className="px-3 py-3 text-[13px] text-muted-foreground">No workspaces found.</p>;

  return workspaces.map((workspace) => (
    <DropdownMenuItem key={workspace.id} data-testid={`workspace-option-${workspace.slug}`} onSelect={() => onSelect(workspace.id)}>
      <WorkspaceAvatar seed={workspace.id} className="rounded-full" />
      <div className="min-w-0 flex-1">
        <WorkspaceMeta workspace={workspace} />
      </div>
      {workspace.id === activeId && <Check className="text-primary" />}
    </DropdownMenuItem>
  ));
}
