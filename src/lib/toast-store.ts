export type ToastType = 'success' | 'error';

export interface ToastData {
  id: string;
  type: ToastType;
  title: string;
  /** A button under the text. Pressing it also closes the toast. */
  action?: { label: string; onClick: () => void };
}

/** More than this and the oldest leave first. */
const LIMIT = 5;

let toasts: readonly ToastData[] = [];
let nextId = 0;
const listeners = new Set<() => void>();

function set(next: readonly ToastData[]) {
  toasts = next;
  listeners.forEach((listener) => listener());
}

/** Newest first. */
export const getToasts = () => toasts;

export function subscribeToToasts(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** Shows a toast from anywhere, inside React or not. */
export function addToast(toast: Omit<ToastData, 'id'>) {
  set([{ ...toast, id: `toast-${nextId++}` }, ...toasts].slice(0, LIMIT));
}

export const dismissToast = (id: string) => set(toasts.filter((toast) => toast.id !== id));
