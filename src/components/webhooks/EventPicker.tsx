import { WELL } from '@/components/avara/styles';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { EVERY_EVENT, groupEvents, setEvents, type EventGroup } from '@/lib/webhook-events';
import type { WebhookEventOption } from '@/types';

function Group({ group, value, onChange }: { group: EventGroup; value: string[]; onChange: (value: string[]) => void }) {
  const keys = group.events.map((event) => event.key);
  const all = keys.every((key) => value.includes(key));

  return (
    <fieldset className={cn('rounded-[1.25rem] px-4 pb-2 pt-3', WELL)}>
      <legend className="sr-only">{group.label}</legend>
      <div className="flex items-center justify-between pb-1.5 text-[13px]">
        <span aria-hidden className="font-medium">{group.label}</span>
        <button type="button" onClick={() => onChange(setEvents(value, keys, !all))} className="text-muted-foreground transition-colors hover:text-foreground">
          {all ? 'Clear' : 'Select all'}
          <span className="sr-only"> {group.label}</span>
        </button>
      </div>
      <div className="grid gap-x-6 sm:grid-cols-2">
        {group.events.map((event) => (
          <label key={event.key} className="flex cursor-pointer items-start gap-3 py-2 text-[13px]">
            <input
              type="checkbox"
              data-testid={`webhook-event-${event.key}`}
              checked={value.includes(event.key)}
              onChange={(change) => onChange(setEvents(value, [event.key], change.target.checked))}
              className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
            />
            <span className="min-w-0">
              <span className="block">{event.label}</span>
              <span className="block font-code text-[11.5px] text-muted-foreground">{event.key}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Every event, or a choice of them by kind. */
export function EventPicker({ options, value, onChange }: { options: WebhookEventOption[]; value: string[]; onChange: (value: string[]) => void }) {
  const every = value.includes(EVERY_EVENT);

  return (
    <div className="space-y-3">
      <label className="flex cursor-pointer items-center justify-between gap-4 text-[13px]">
        Send every event
        <Switch data-testid="webhook-every-event" checked={every} onCheckedChange={(on) => onChange(on ? [EVERY_EVENT] : [])} />
      </label>
      {!every && groupEvents(options).map((group) => <Group key={group.prefix} group={group} value={value} onChange={onChange} />)}
    </div>
  );
}
