import { Check } from 'lucide-react';
import { FOCUS } from '@/components/avara/styles';
import { BUILDER_STEPS } from '@/hooks/useCampaignBuilder';
import { cn } from '@/lib/utils';

/** The five steps. Finished ones can be opened again. On phones only the current one is named. */
export function StepRail({ step, onOpen }: { step: number; onOpen: (step: number) => void }) {
  return (
    <ol aria-label="Campaign steps" className="mb-6 flex items-center gap-2 sm:gap-3">
      {BUILDER_STEPS.map((label, index) => {
        const done = index < step;
        const current = index === step;
        return (
          <li key={label} className="flex items-center gap-2 sm:gap-3">
            {index > 0 && <span aria-hidden className={cn('h-px w-3 sm:w-6', index <= step ? 'bg-primary' : 'bg-foreground/15')} />}
            <button
              type="button"
              disabled={!done}
              onClick={() => onOpen(index)}
              aria-current={current ? 'step' : undefined}
              data-testid={`campaign-step-${index}`}
              className={cn('flex items-center gap-2 rounded-full text-[13px] font-medium transition-colors', FOCUS, current ? 'text-foreground' : 'text-muted-foreground', done && 'hover:text-foreground')}
            >
              <span className={cn('grid h-7 w-7 place-items-center rounded-full text-[12px] tabular-nums', current ? 'bg-[hsl(151_75%_22%)] text-white' : done ? 'bg-primary/15 text-emerald-700 dark:text-primary' : 'bg-foreground/[0.06]')}>
                {done ? <Check className="h-3.5 w-3.5" /> : index + 1}
              </span>
              <span className={cn(!current && 'sr-only md:not-sr-only')}>{label}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
