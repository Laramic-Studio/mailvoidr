import type { ButtonHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';
import { FOCUS } from '@/components/avara/styles';
import { cn } from '@/lib/utils';

/** A small icon button on a floating bar. Pressing it leaves the caret where it was. */
export function ToolButton({ icon: Icon, label, active, className, ...rest }: { icon: LucideIcon; label: string; active?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      onMouseDown={(event) => event.preventDefault()}
      {...rest}
      className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors duration-200 hover:bg-foreground/[0.06] hover:text-foreground disabled:pointer-events-none disabled:opacity-35', FOCUS, active && 'bg-foreground/[0.08] text-foreground', className)}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

export const FLOATING_BAR = 'flex items-center gap-0.5 rounded-full bg-card p-1 text-foreground shadow-[0_2px_4px_rgb(0_0_0/0.05),0_14px_32px_-14px_rgb(0_0_0/0.35)] ring-1 ring-black/[0.06] dark:ring-border';

export const BarRule = () => <span aria-hidden className="mx-1 h-4 w-px shrink-0 bg-border" />;
