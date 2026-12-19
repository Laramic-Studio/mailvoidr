import { isViewingAs, sessionStore, WORKSPACE_STORAGE_KEY } from '@/lib/auth-storage';

/**
 * Opens a workspace with a full page load, so nothing from the previous one
 * stays on screen or in memory. The server already has it as the active one.
 */
export function enterWorkspace(workspaceId: string, path = '/dashboard'): void {
  sessionStore().setItem(WORKSPACE_STORAGE_KEY, workspaceId);
  window.location.assign(path);
}

/**
 * The section being viewed, e.g. /dashboard/templates/123 → /dashboard/templates.
 * The item itself belongs to the old workspace.
 */
export function currentSection(): string {
  const [area, section] = window.location.pathname.split('/').filter(Boolean);

  return area === 'dashboard' && section ? `/dashboard/${section}` : '/dashboard';
}

/**
 * The active workspace is shared by all tabs, so a switch in one tab reloads
 * the others. Otherwise they would show one workspace and save to another.
 */
export function followWorkspaceFromOtherTabs(): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== WORKSPACE_STORAGE_KEY || isViewingAs()) return;
    if (!event.oldValue || !event.newValue || event.oldValue === event.newValue) return;

    window.location.assign(currentSection());
  };

  window.addEventListener('storage', onStorage);

  return () => window.removeEventListener('storage', onStorage);
}
