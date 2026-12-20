import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { FOCUS, SOFT, WELL_HOVER } from '../styles';

const RING = 12 * 2 * Math.PI;

/** The close button, with a ring that runs out. The ring is the clock: when it is gone, so is the toast. */
export function CloseTimer({ duration, paused, onDone }: { duration: number; paused: boolean; onDone: () => void }) {
  const ring = useRef<SVGCircleElement>(null);
  const clock = useRef<Animation | null>(null);
  const done = useRef(onDone);

  useEffect(() => {
    done.current = onDone;
  });

  useEffect(() => {
    const animation = ring.current?.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: RING }], { duration, easing: 'linear', fill: 'forwards' });
    if (!animation) return;
    clock.current = animation;
    animation.finished.then(() => done.current(), () => {});
    return () => animation.cancel();
  }, [duration]);

  useEffect(() => {
    if (paused) clock.current?.pause();
    else clock.current?.play();
  }, [paused, duration]);

  return (
    <button
      type="button"
      onClick={onDone}
      aria-label="Dismiss notification"
      className={cn('absolute right-3 top-3.5 grid h-8 w-8 place-items-center rounded-full text-muted-foreground transition-colors duration-300 hover:text-foreground', WELL_HOVER, SOFT, FOCUS)}
    >
      <svg aria-hidden viewBox="0 0 28 28" className="pointer-events-none absolute inset-0 h-8 w-8 -rotate-90 text-foreground/25">
        <circle ref={ring} cx="14" cy="14" r="12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeDasharray={RING} />
      </svg>
      <X className="h-3.5 w-3.5" />
    </button>
  );
}
