import type { ReactNode } from 'react';

/** A step's scrolling content with its buttons fixed underneath. */
export function ImportStep({ footer, children }: { footer?: ReactNode; children: ReactNode }) {
  return (
    <>
      <div className="flex-1 space-y-5 overflow-y-auto px-6 pb-6 pt-1">{children}</div>
      {footer && <footer className="flex items-center justify-between gap-3 border-t border-border/60 px-6 py-4">{footer}</footer>}
    </>
  );
}
