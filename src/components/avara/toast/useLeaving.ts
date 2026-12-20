import { useEffect, useState } from 'react';
import type { ToastData } from '@/lib/toast-store';

const LEAVE_MS = 260;

export interface RenderedToast {
  toast: ToastData;
  leaving: boolean;
}

/** The toasts to draw. A dismissed one stays for a moment so it can blur out. */
export function useLeaving(toasts: readonly ToastData[]): RenderedToast[] {
  const [rendered, setRendered] = useState<RenderedToast[]>([]);

  useEffect(() => {
    setRendered((previous) => {
      const known = new Set(previous.map((item) => item.toast.id));
      const live = new Set(toasts.map((toast) => toast.id));
      const added = toasts.filter((toast) => !known.has(toast.id)).map((toast) => ({ toast, leaving: false }));
      return [...added, ...previous.map((item) => ({ ...item, leaving: !live.has(item.toast.id) }))];
    });
  }, [toasts]);

  useEffect(() => {
    if (!rendered.some((item) => item.leaving)) return;
    const timer = setTimeout(() => setRendered((list) => list.filter((item) => !item.leaving)), LEAVE_MS);
    return () => clearTimeout(timer);
  }, [rendered]);

  return rendered;
}
