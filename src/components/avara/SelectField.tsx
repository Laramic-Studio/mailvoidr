import type { ReactNode } from 'react';
import { FormSelect, type FormSelectOption } from '@/components/form/FormSelect';

/** A FormSelect with the same label style as TextField. */
export function SelectField({
  label,
  note,
  className,
  ...select
}: {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  options: readonly FormSelectOption[];
  placeholder?: string;
  note?: ReactNode;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <div className={className}>
      <p className="mb-1.5 text-[13px]">{label}</p>
      <FormSelect {...select} ariaLabel={label} />
      {note && <div className="mt-1.5 px-4 text-[12.5px] text-muted-foreground">{note}</div>}
    </div>
  );
}
