import { TextField } from '@/components/avara/TextField';

/** Who else gets this ticket's messages by email. */
export function CcField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <TextField
      label="Cc (optional)"
      value={value}
      onChange={onChange}
      placeholder="name@example.com, name@example.com"
      autoComplete="off"
      autoCapitalize="none"
      spellCheck={false}
      note="They get every message on this ticket by email. Up to 5 people."
      data-testid="ticket-cc"
    />
  );
}
