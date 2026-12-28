import * as Slider from '@radix-ui/react-slider';
import { useState } from 'react';
import { SOFT, WELL } from '@/components/avara/styles';
import { cn } from '@/lib/utils';

/**
 * A number you can drag or type. The whole field is the track, with its name written on it.
 * The handle shows on hover and focus only, so at rest it never cuts through the name.
 */
export function SliderField({ label, value, min, max, step = 1, unit = 'px', onChange }: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
}) {
  const [typed, setTyped] = useState<string | null>(null);

  const commit = () => {
    const next = Number(typed);
    if (typed?.trim() && Number.isFinite(next)) onChange(Math.min(max, Math.max(min, Math.round(next))));
    setTyped(null);
  };

  return (
    <div className={cn('group relative h-11 overflow-hidden rounded-full focus-within:ring-2 focus-within:ring-foreground/20', WELL)}>
      <Slider.Root value={[value]} min={min} max={max} step={step} onValueChange={([next]) => onChange(next)} className="absolute inset-0 flex touch-none select-none items-center">
        <Slider.Track className="relative h-full w-full cursor-ew-resize">
          <Slider.Range className="absolute h-full bg-foreground/[0.07] dark:bg-white/[0.09]" />
        </Slider.Track>
        <Slider.Thumb aria-label={label} className={cn('block h-5 w-[3px] cursor-ew-resize rounded-full bg-foreground/40 opacity-0 outline-none transition-[height,background-color,opacity] duration-300 hover:h-6 hover:bg-foreground focus-visible:h-6 focus-visible:bg-foreground focus-visible:opacity-100 group-hover:opacity-100', SOFT)} />
      </Slider.Root>
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[13px]">{label}</span>
      <label className="absolute right-4 top-1/2 flex -translate-y-1/2 items-center text-[13px] tabular-nums text-muted-foreground">
        <input
          aria-label={`${label}, exact value`}
          inputMode="numeric"
          value={typed ?? String(value)}
          onFocus={(event) => event.target.select()}
          onChange={(event) => setTyped(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }}
          className="w-9 bg-transparent text-right text-foreground outline-none"
        />
        {unit}
      </label>
    </div>
  );
}
