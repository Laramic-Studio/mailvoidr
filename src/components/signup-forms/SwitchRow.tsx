import { Switch } from '@/components/ui/switch';

export function SwitchRow({ label, note, checked, disabled, onChange }: { label: string; note?: string; checked: boolean; disabled?: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-5 py-1.5 text-[13.5px]">
      <span>
        {label}
        {note && <span className="mt-0.5 block text-[12.5px] text-muted-foreground">{note}</span>}
      </span>
      <Switch checked={checked} disabled={disabled} onCheckedChange={onChange} aria-label={label} />
    </label>
  );
}
