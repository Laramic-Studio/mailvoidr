import { Plus, X } from 'lucide-react';
import { IconAction } from '@/components/avara/IconAction';
import { PillButton } from '@/components/avara/PillButton';
import { FIELD } from '@/components/avara/TextField';
import { cn } from '@/lib/utils';

interface Part<T> {
  key: keyof T & string;
  placeholder: string;
  /** Tidies the value when the field is left. */
  finish?: (value: string) => string;
}

/** A list of pairs, such as a name and its price or link. */
export function ItemsField<T extends Record<string, string>>({ items, first, second, blank, onChange }: {
  items: T[];
  first: Part<T>;
  second: Part<T>;
  blank: T;
  onChange: (items: T[]) => void;
}) {
  const set = (index: number, key: string, value: string) => {
    if (items[index][key] !== value) onChange(items.map((item, i) => (i === index ? { ...item, [key]: value } : item)));
  };

  return (
    <div className="space-y-2">
      {items.map((item, index) => (
        <div key={index} className="flex items-center gap-1">
          <div className="grid min-w-0 flex-1 grid-cols-2 gap-1.5">
            {[first, second].map(({ key, placeholder, finish }) => (
              <input
                key={key}
                aria-label={`${placeholder} ${index + 1}`}
                placeholder={placeholder}
                value={item[key]}
                onChange={(event) => set(index, key, event.target.value)}
                onBlur={(event) => { if (finish) set(index, key, finish(event.target.value)); }}
                className={cn(FIELD, 'h-10 rounded-full px-3.5')}
              />
            ))}
          </div>
          <IconAction icon={X} label={`Remove line ${index + 1}`} onClick={() => onChange(items.filter((_, i) => i !== index))} />
        </div>
      ))}
      <PillButton icon={Plus} className="w-full" onClick={() => onChange([...items, { ...blank }])}>Add a line</PillButton>
    </div>
  );
}
