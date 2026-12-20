import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { TRAY } from './styles';

const DOT = { info: 'bg-sky-500', good: 'bg-primary', warn: 'bg-amber-500', error: 'bg-rose-500' };

/** Something the reader should know or do now. The dot says how serious it is, the words say what. */
export function Notice({
  tone = 'info',
  alert,
  action,
  testId,
  className,
  children,
}: {
  tone?: keyof typeof DOT;
  /** Read out at once by screen readers. For errors only. */
  alert?: boolean;
  action?: ReactNode;
  testId?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      role={alert ? 'alert' : 'status'}
      data-testid={testId}
      className={cn(TRAY, 'flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-[1.5rem] px-6 py-4 text-[13.5px] leading-relaxed', className)}
    >
      <div className="flex min-w-0 flex-1 basis-64 items-start gap-3">
        <span aria-hidden className={cn('mt-[0.45rem] h-2 w-2 shrink-0 rounded-full', DOT[tone])} />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
      {action && <div className="flex flex-wrap gap-2">{action}</div>}
    </section>
  );
}
