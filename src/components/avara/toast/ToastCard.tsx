import { useEffect, useRef, useState } from 'react';
import { CircleAlert, CircleCheck } from 'lucide-react';
import type { ToastData } from '@/lib/toast-store';
import { cn } from '@/lib/utils';
import { blurIn } from '../motion';
import { PillButton } from '../PillButton';
import { SOFT, TRAY } from '../styles';
import { CloseTimer } from './CloseTimer';
import { useSwipeAway } from './useSwipeAway';

const DURATION = 4500;
/** Longer when there is something to press. */
const DURATION_WITH_ACTION = 8000;

const LOOK = {
  success: { icon: CircleCheck, chip: 'bg-primary/10 text-emerald-700 dark:text-primary' },
  error: { icon: CircleAlert, chip: 'bg-rose-500/10 text-rose-700 dark:text-rose-400' },
};

/** One toast. It comes out of a blur, part by part, and goes back into one. */
export function ToastCard({
  toast: { id, type, title, action },
  leaving,
  behind,
  paused,
  onHeight,
  onDismiss,
}: {
  toast: ToastData;
  leaving: boolean;
  /** Under another toast: an empty card, so its text does not peek out. */
  behind: boolean;
  paused: boolean;
  onHeight: (id: string, height: number) => void;
  onDismiss: () => void;
}) {
  const card = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const swipe = useSwipeAway(onDismiss);
  const { icon: Icon, chip } = LOOK[type];

  // Shows on the next frame, so the transition has somewhere to start.
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(true));
    blurIn(Array.from(card.current?.querySelectorAll<HTMLElement>('[data-part]') ?? []), 40, 70);
    return () => cancelAnimationFrame(frame);
  }, []);

  // The stack lays toasts out by their real heights.
  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const observer = new ResizeObserver(() => onHeight(id, el.offsetHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, [id, onHeight]);

  return (
    <div {...swipe} className={cn('touch-pan-y transition-[transform,opacity] duration-500 motion-reduce:transition-none', SOFT)}>
      <div
        ref={card}
        data-testid={`toast-${type}`}
        className={cn(
          'relative flex w-full items-start gap-3 p-3 pr-14 text-foreground transition-[opacity,filter,transform] motion-reduce:transition-none',
          TRAY,
          '[&>*]:transition-opacity [&>*]:duration-300',
          behind && '[&>*]:opacity-0',
          'rounded-[1.25rem]',
          SOFT,
          leaving ? 'duration-200' : 'duration-500',
          shown && !leaving ? 'opacity-100' : 'opacity-0 blur-[6px]',
          !leaving && !shown && '-translate-y-3.5',
          leaving && '-translate-y-1',
        )}
      >
        <span data-part className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-full', chip)}>
          <Icon aria-hidden className="h-[1.125rem] w-[1.125rem]" />
        </span>
        <div className="min-w-0 flex-1 py-2">
          <p data-part className="text-[13.5px] font-medium leading-5 [overflow-wrap:anywhere]">{title}</p>
          {action && (
            <div data-part className="mt-2.5">
              <PillButton
                className="h-8 px-3.5 text-[12.5px]"
                onClick={() => {
                  action.onClick();
                  onDismiss();
                }}
              >
                {action.label}
              </PillButton>
            </div>
          )}
        </div>
        <CloseTimer duration={action ? DURATION_WITH_ACTION : DURATION} paused={paused || leaving} onDone={onDismiss} />
      </div>
    </div>
  );
}
