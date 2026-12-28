import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { IconAction } from '@/components/avara/IconAction';
import { WELL } from '@/components/avara/styles';
import { isColor } from '@/lib/email-builder/color';
import { cn } from '@/lib/utils';

/** A colour to pick or type. With `fallback`, an empty value follows the email's style and can go back to it. */
export function ColorField({ label, value, fallback, onChange }: { label: string; value: string; fallback?: string; onChange: (value: string) => void }) {
  const [typed, setTyped] = useState<string | null>(null);
  const shown = value || fallback || '#000000';

  const commit = () => {
    const next = `#${(typed ?? '').trim().replace(/^#/, '')}`;
    if (isColor(next) && next.toUpperCase() !== shown.toUpperCase()) onChange(next.toUpperCase());
    setTyped(null);
  };

  return (
    <div className={cn('flex h-11 items-center gap-2 rounded-full pl-4 pr-2 text-[13px] focus-within:ring-2 focus-within:ring-foreground/20', WELL)}>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {fallback && value && <IconAction icon={RotateCcw} label={`Reset ${label.toLowerCase()}`} onClick={() => onChange('')} />}
      <input
        aria-label={`${label}, colour value`}
        value={typed ?? shown}
        spellCheck={false}
        onFocus={(event) => event.target.select()}
        onChange={(event) => setTyped(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }}
        className="w-[68px] bg-transparent text-right font-code text-[12px] uppercase text-muted-foreground outline-none focus:text-foreground"
      />
      <span className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full ring-1 ring-black/10 dark:ring-white/20" style={{ background: shown }}>
        <input type="color" aria-label={label} value={shown} onChange={(event) => onChange(event.target.value.toUpperCase())} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
      </span>
    </div>
  );
}
