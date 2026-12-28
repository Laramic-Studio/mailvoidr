import { FOCUS } from '@/components/avara/styles';
import { PALETTES } from '@/lib/email-builder/theme';
import { cn } from '@/lib/utils';
import { useBuilder } from '../builder-context';

/** Colour sets, each shown as a small email. */
export function PalettePicker() {
  const { doc: { theme }, patchTheme } = useBuilder();
  return (
    <div role="group" aria-label="Colour sets" className="grid grid-cols-3 gap-1.5 pb-1">
      {PALETTES.map(({ name, colors }) => {
        const chosen = Object.entries(colors).every(([key, value]) => theme[key as keyof typeof colors] === value);
        return (
          <button
            key={name}
            type="button"
            aria-pressed={chosen}
            onClick={() => patchTheme(colors)}
            className={cn('rounded-[1.1rem] p-1 text-center text-[12px] ring-1 ring-border transition-shadow duration-300 hover:ring-foreground/30', FOCUS, chosen && 'ring-2 ring-foreground hover:ring-foreground')}
          >
            <span className="flex h-14 items-end justify-center rounded-[0.9rem] px-2.5 pt-2.5" style={{ background: colors.background }}>
              <span className="flex h-full w-full flex-col gap-1.5 rounded-t-md p-2" style={{ background: colors.surface }}>
                <span className="h-1 w-3/4 rounded-full" style={{ background: colors.text }} />
                <span className="h-2.5 w-1/2 rounded-full" style={{ background: colors.accent }} />
              </span>
            </span>
            <span className="block py-1.5">{name}</span>
          </button>
        );
      })}
    </div>
  );
}
