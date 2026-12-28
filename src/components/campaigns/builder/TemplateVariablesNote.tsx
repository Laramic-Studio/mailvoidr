import type { EmailTemplate } from '@/types';

/** What every subscriber has. Anything else comes from their custom fields. */
const FROM_SUBSCRIBER = new Set(['name', 'first_name', 'last_name', 'email']);

/** Points out variables that most subscribers have no value for, such as an order number. */
export function TemplateVariablesNote({ template }: { template: EmailTemplate | undefined }) {
  const others = (template?.variables ?? []).filter((variable) => !FROM_SUBSCRIBER.has(variable.key));
  if (!others.length) return null;

  return (
    <div className="mt-2 px-4 text-[12.5px] text-muted-foreground">
      <p>Filled from a custom field with the same name. Subscribers without one get:</p>
      <ul className="mt-1 space-y-0.5">
        {others.map(({ key, default: value }) => (
          <li key={key}><code className="font-code text-foreground">{`{{${key}}}`}</code> {value ? `“${value}”` : 'nothing'}</li>
        ))}
      </ul>
    </div>
  );
}
