import { TextField } from '@/components/avara/TextField';
import { completeLink } from '@/lib/email-builder/sanitize';

/** A web address, email address or variable. "example.com" becomes a full link when you leave the field. */
export function LinkField({ label = 'Link', value, note, onChange }: { label?: string; value: string; note?: string; onChange: (value: string) => void }) {
  return (
    <TextField
      label={label}
      placeholder="example.com or {{link}}"
      value={value}
      note={note}
      onChange={onChange}
      onBlur={() => { if (completeLink(value) !== value) onChange(completeLink(value)); }}
    />
  );
}
