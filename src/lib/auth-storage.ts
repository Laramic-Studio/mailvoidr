export const TOKEN_STORAGE_KEY = 'mailvoidr_access_token';
export const REFRESH_TOKEN_STORAGE_KEY = 'mailvoidr_refresh_token';
export const WORKSPACE_STORAGE_KEY = 'mailvoidr_workspace_id';
const VIEW_AS_KEY = 'mailvoidr_view_as';

/** Where an admin lands from "Log in as user", and where an ended view goes. */
export const VIEW_AS_PATH = '/auth/view-as';

/** True in a tab where a MailVoidr admin is viewing a customer's account. */
export function isViewingAs(): boolean {
  return sessionStorage.getItem(VIEW_AS_KEY) === '1';
}

/**
 * Where this tab keeps its session. An admin's view lives in sessionStorage,
 * which is per tab, so it never replaces a real login in another tab.
 */
export function sessionStore(): Storage {
  return isViewingAs() ? sessionStorage : localStorage;
}

export function startViewingAs(token: string): void {
  sessionStorage.removeItem(WORKSPACE_STORAGE_KEY);
  sessionStorage.setItem(VIEW_AS_KEY, '1');
  sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function stopViewingAs(): void {
  sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  sessionStorage.removeItem(WORKSPACE_STORAGE_KEY);
  sessionStorage.removeItem(VIEW_AS_KEY);
}

export function readAccessToken(): string | null {
  return sessionStore().getItem(TOKEN_STORAGE_KEY);
}

export function writeAccessToken(token: string): void {
  sessionStore().setItem(TOKEN_STORAGE_KEY, token);
}

export function clearAuthStorage(): void {
  sessionStore().removeItem(TOKEN_STORAGE_KEY);
  sessionStore().removeItem(REFRESH_TOKEN_STORAGE_KEY);
}
