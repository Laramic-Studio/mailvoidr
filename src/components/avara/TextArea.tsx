import type { ReactNode, TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { FIELD } from './TextField';

interface TextAreaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> {
  label: string;
  value: string;
  onChange: (value: string) => void;
  note?: ReactNode;
}

/** Several lines of text with their label. */
export function TextArea({ label, value, onChange, note, className, ...input }: TextAreaProps) {
  return (
    <div>
      <label className="block text-[13px]">
        {label}
        <textarea
          rows={4}
          {...input}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={cn(FIELD, 'mt-1.5 block resize-y rounded-[1.25rem] py-3 leading-relaxed', className)}
        />
      </label>
      {note && <div className="mt-1.5 px-4 text-[12.5px] text-muted-foreground">{note}</div>}
    </div>
  );
}
