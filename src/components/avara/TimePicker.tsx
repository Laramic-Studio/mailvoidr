import { FormSelect } from '@/components/form/FormSelect';

const HOURS = Array.from({ length: 24 }, (_, hour) => {
  const value = String(hour).padStart(2, '0');
  return { value, label: `${value} h` };
});
const MINUTES = Array.from({ length: 60 }, (_, minute) => {
  const value = String(minute).padStart(2, '0');
  return { value, label: `${value} min` };
});

export function TimePicker({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const [hour = '09', minute = '00'] = value.split(':');

  return (
    <div>
      <p className="mb-1.5 text-[13px]">{label}</p>
      <div className="grid grid-cols-2 gap-2">
        <FormSelect ariaLabel={`${label} hour`} value={hour} onValueChange={(next) => onChange(`${next}:${minute}`)} options={HOURS} />
        <FormSelect ariaLabel={`${label} minute`} value={minute} onValueChange={(next) => onChange(`${hour}:${next}`)} options={MINUTES} />
      </div>
    </div>
  );
}
