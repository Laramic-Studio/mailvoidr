import { beforeEach, describe, expect, it, vi } from 'vitest';
import { addToast, dismissToast, getToasts, subscribeToToasts } from './toast-store';

const titles = () => getToasts().map((toast) => toast.title);

describe('toast store', () => {
  beforeEach(() => getToasts().forEach((toast) => dismissToast(toast.id)));

  it('puts the newest first and keeps five', () => {
    ['1', '2', '3', '4', '5', '6'].forEach((title) => addToast({ type: 'success', title }));
    expect(titles()).toEqual(['6', '5', '4', '3', '2']);
  });

  it('dismisses one and tells listeners until they leave', () => {
    const listener = vi.fn();
    const stop = subscribeToToasts(listener);
    addToast({ type: 'error', title: 'a' });
    addToast({ type: 'error', title: 'b' });
    dismissToast(getToasts()[1].id);
    expect(titles()).toEqual(['b']);
    expect(listener).toHaveBeenCalledTimes(3);
    stop();
    addToast({ type: 'error', title: 'c' });
    expect(listener).toHaveBeenCalledTimes(3);
  });
});
