import { useEffect, useRef } from 'react';
import { Loader2 } from 'lucide-react';

/** Sits at the end of a list and asks for the next page when it comes into view. */
export function LoadMore({ busy, onReach }: { busy: boolean; onReach: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const reach = useRef(onReach);
  reach.current = onReach;

  useEffect(() => {
    if (!ref.current || busy) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && reach.current(), { rootMargin: '120px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [busy]);

  return (
    <div ref={ref} className="grid h-12 place-items-center text-muted-foreground">
      {busy && <Loader2 className="h-4 w-4 animate-spin" />}
    </div>
  );
}
