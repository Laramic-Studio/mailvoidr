import type { ComponentType, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { EMPTY_ART, type EmptyArtName } from '@/components/empty-art';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  title: string;
  description?: ReactNode;
  /** The line drawing above the title. Pick the one closest to what is missing. */
  art?: EmptyArtName;
  /** Primary call to action — usually an {@link EmptyStateButton}. */
  action?: ReactNode;
  /** Secondary text under the action, e.g. a tip or a link. */
  hint?: ReactNode;
  /** `compact` is for empties that sit inside a card or panel next to other content. */
  size?: 'default' | 'compact';
  /** Adds the standard bordered card around the empty state, for use outside a table/list container. */
  framed?: boolean;
  testId?: string;
  className?: string;
}

/** Shared empty state for dashboard pages: a line drawing, what is missing, and what to do about it. */
export function EmptyState({
  title,
  description,
  art = 'activity',
  action,
  hint,
  size = 'default',
  framed = false,
  testId = 'empty-state',
  className,
}: EmptyStateProps) {
  const compact = size === 'compact';
  const Art = EMPTY_ART[art];

  return (
    <div
      data-testid={testId}
      className={cn('px-6 text-center', compact ? 'py-8' : 'py-14', framed && 'rounded-[1.25rem] border border-border bg-card', className)}
    >
      <div className={cn('mx-auto', compact ? 'h-[104px] w-[154px]' : 'h-[168px] w-[248px]')}>
        <Art />
      </div>
      <div className={cn('animate-fade mx-auto max-w-sm', compact ? 'mt-4' : 'mt-7')}>
        <h3 className={cn('font-medium tracking-tight', compact ? 'text-[14px]' : 'text-[16px]')}>{title}</h3>
        {description ? (
          <p className={cn('mt-1 text-balance leading-relaxed text-muted-foreground', compact ? 'text-[13px]' : 'text-[14px]')}>{description}</p>
        ) : null}
        {action ? <div className={compact ? 'mt-4' : 'mt-6'}>{action}</div> : null}
        {hint ? <div className="mt-3 text-[12px] text-muted-foreground">{hint}</div> : null}
      </div>
    </div>
  );
}

interface EmptyStateButtonProps {
  children: ReactNode;
  icon?: ComponentType<{ className?: string }>;
  onClick?: () => void;
  /** Renders a router link instead of a button. */
  to?: string;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  testId?: string;
}

/** The call-to-action button used inside {@link EmptyState}. */
export function EmptyStateButton({
  children,
  icon: Icon,
  onClick,
  to,
  variant = 'primary',
  disabled,
  testId,
}: EmptyStateButtonProps) {
  const className = cn(
    'inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-[13px] font-medium transition-[background-color,box-shadow,scale] duration-150 disabled:opacity-50',
    variant === 'primary'
      ? 'border border-primary/60 bg-[hsl(151_75%_22%)] text-white hover:border-primary/80 hover:bg-[hsl(151_75%_26%)]'
      : 'border border-border hover:bg-accent',
  );
  const content = (
    <>
      {Icon ? <Icon className="h-3.5 w-3.5" /> : null}
      {children}
    </>
  );

  if (to) {
    return (
      <Link to={to} data-testid={testId} data-press className={className}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" data-testid={testId} disabled={disabled} onClick={onClick} className={className}>
      {content}
    </button>
  );
}
