import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { dismissToast, getToasts, subscribeToToasts } from '@/lib/toast-store';
import { cn } from '@/lib/utils';
import { SOFT } from '../styles';
import { ToastCard } from './ToastCard';
import { useEngaged } from './useEngaged';
import { useLeaving } from './useLeaving';

const GAP = 10;
/** How far each toast behind the front one shows. */
const PEEK = 12;
const VISIBLE = 3;

/** Every toast, newest in front. The pile opens on hover, focus or a tap. Mount it once. Adapted from Avara UI (MIT). */
export function Toaster() {
  const items = useLeaving(useSyncExternalStore(subscribeToToasts, getToasts));
  const [heights, setHeights] = useState<Record<string, number>>({});
  const { engaged, reset, releaseFocus, props } = useEngaged();
  const empty = items.length === 0;

  useEffect(() => {
    if (!empty) return;
    reset();
    setHeights({});
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the stack empties
  }, [empty]);

  const dismiss = (id: string) => {
    dismissToast(id);
    releaseFocus();
  };
  const onHeight = useCallback((id: string, height: number) => setHeights((all) => (all[id] === height ? all : { ...all, [id]: height })), []);
  const heightAt = (index: number) => heights[items[index].toast.id] ?? 60;
  const topOf = (index: number) => (engaged ? items.slice(0, index).reduce((sum, _, i) => sum + heightAt(i) + GAP, 0) : index * PEEK);
  const last = engaged ? items.length - 1 : Math.min(items.length, VISIBLE) - 1;

  return (
    // Always on the page, even when empty, or screen readers miss the first toast.
    <section
      {...props}
      aria-label="Notifications"
      aria-live="polite"
      data-toasts=""
      className="pointer-events-none fixed left-1/2 top-3 z-[9999] w-[min(380px,calc(100vw-1.25rem))] -translate-x-1/2 sm:top-4"
    >
      {/* While open it catches the pointer, so crossing a gap does not fold the pile. */}
      <div className={cn('relative', engaged && 'pointer-events-auto')} style={{ height: empty ? 0 : topOf(last) + heightAt(engaged ? last : 0) }}>
        {items.map(({ toast, leaving }, index) => {
          const behind = !engaged && index > 0;
          const hidden = !engaged && index >= VISIBLE;

          return (
            <div
              key={toast.id}
              className={cn('pointer-events-auto absolute inset-x-0 top-0 origin-top transition-[transform,opacity] duration-500 motion-reduce:transition-none', SOFT, behind && 'overflow-hidden rounded-[1.25rem]')}
              style={{
                zIndex: 100 - index,
                transform: `translateY(${topOf(index)}px) scale(${behind ? 1 - index * 0.05 : 1})`,
                opacity: hidden ? 0 : behind ? 1 - index * 0.2 : 1,
                height: behind ? heightAt(0) : undefined,
                pointerEvents: hidden || leaving ? 'none' : undefined,
              }}
            >
              <ToastCard toast={toast} leaving={leaving} behind={behind} paused={engaged} onHeight={onHeight} onDismiss={() => dismiss(toast.id)} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
