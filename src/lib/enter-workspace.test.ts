import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { WORKSPACE_STORAGE_KEY } from '@/lib/auth-storage';
import { currentSection, enterWorkspace, followWorkspaceFromOtherTabs } from './enter-workspace';

const assign = vi.fn();

beforeEach(() => {
  assign.mockReset();
  vi.stubGlobal('location', { pathname: '/dashboard/templates/123', assign });
});
afterEach(() => vi.unstubAllGlobals());

it('keeps the section but not the item', () => {
  expect(currentSection()).toBe('/dashboard/templates');
});

it('stores the workspace and loads the page again', () => {
  enterWorkspace('blog', '/dashboard/logs');

  expect(localStorage.getItem(WORKSPACE_STORAGE_KEY)).toBe('blog');
  expect(assign).toHaveBeenCalledWith('/dashboard/logs');
});

it('reloads when another tab switches, but not when it only signs in', () => {
  const stop = followWorkspaceFromOtherTabs();
  const change = (oldValue: string | null, newValue: string | null) =>
    window.dispatchEvent(new StorageEvent('storage', { key: WORKSPACE_STORAGE_KEY, oldValue, newValue }));

  change(null, 'shop');
  expect(assign).not.toHaveBeenCalled();

  change('shop', 'blog');
  expect(assign).toHaveBeenCalledWith('/dashboard/templates');
  stop();
});
