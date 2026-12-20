import { useWorkspaces } from '@/hooks/useWorkspaces';
import { canEditAs } from '@/lib/team-roles';

/** Whether you may change things in the open workspace, or only look. */
export function useCanEdit(): boolean {
  return canEditAs(useWorkspaces().currentWorkspace?.role);
}
