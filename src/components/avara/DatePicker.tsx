import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { DayPicker } from 'react-day-picker';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { FIELD } from './TextField';
import { FOCUS, MENU_PANEL, WELL, WELL_HOVER } from './styles';

function parseDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function dateValue(date: Date) {
  const part = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${part(date.getMonth() + 1)}-${part(date.getDate())}`;
}

export function DatePicker({
  label,
  value,
  onChange,
  minDate,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  minDate?: string;
}) {
  const selected = value ? parseDate(value) : undefined;
  const minimum = minDate ? parseDate(minDate) : undefined;

  return (
    <div>
      <label className="block text-[13px]">{label}</label>
      <Popover>
        <PopoverTrigger asChild>
          <button type="button" aria-label={label} className={cn(FIELD, 'mt-1.5 flex h-11 items-center justify-between rounded-full text-left')}>
            <span className={value ? 'text-foreground' : 'text-muted-foreground'}>
              {selected ? selected.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Choose a date'}
            </span>
            <CalendarDays aria-hidden className="h-4 w-4 shrink-0 text-muted-foreground" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className={cn(MENU_PANEL, 'w-auto border-0 p-2')}>
          <DayPicker
            mode="single"
            selected={selected}
            onSelect={(date) => date && onChange(dateValue(date))}
            disabled={minimum ? { before: minimum } : undefined}
            initialFocus
            className="p-3"
            classNames={{
              months: 'flex flex-col',
              month: 'space-y-3',
              caption: 'relative flex h-8 items-center justify-center',
              caption_label: 'text-[13.5px] font-medium',
              nav_button: cn('absolute top-0 grid h-8 w-8 place-items-center rounded-full transition-colors disabled:opacity-30', WELL, WELL_HOVER, FOCUS),
              nav_button_previous: 'left-0',
              nav_button_next: 'right-0',
              table: 'border-collapse',
              head_row: 'flex',
              head_cell: 'w-9 text-[11.5px] font-normal text-muted-foreground',
              row: 'mt-1 flex',
              cell: 'h-9 w-9 p-0',
              day: cn('h-9 w-9 rounded-full text-[13px] tabular-nums transition-colors hover:bg-foreground/[0.08]', FOCUS),
              day_today: 'font-semibold text-primary',
              day_disabled: 'pointer-events-none opacity-30',
              day_hidden: 'invisible',
              day_selected: 'bg-primary text-primary-foreground hover:bg-primary',
            }}
            components={{
              IconLeft: () => <ChevronLeft className="h-4 w-4" />,
              IconRight: () => <ChevronRight className="h-4 w-4" />,
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
