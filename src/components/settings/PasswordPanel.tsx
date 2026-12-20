import { useState, type FormEvent } from 'react';
import { Panel } from '@/components/avara/Panel';
import { PillButton } from '@/components/avara/PillButton';
import { TextField } from '@/components/avara/TextField';
import { useSettingsMutations } from '@/hooks/useSettings';
import { report } from '@/lib/report';

const BLANK = { current: '', next: '', again: '' };

export function PasswordPanel() {
  const { updatePassword } = useSettingsMutations();
  const [values, setValues] = useState(BLANK);
  const set = (field: keyof typeof BLANK) => (value: string) => setValues((now) => ({ ...now, [field]: value }));
  const mismatch = values.again !== '' && values.next !== values.again;
  const ready = values.current && values.next && values.again && !mismatch && !updatePassword.isPending;

  const save = async (event: FormEvent) => {
    event.preventDefault();
    const payload = { current_password: values.current, password: values.next, password_confirmation: values.again };
    if (await report(() => updatePassword.mutateAsync(payload), 'Password changed.', 'Could not change your password.')) setValues(BLANK);
  };

  return (
    <Panel title="Password">
      <form onSubmit={save} className="grid gap-4 px-6 pb-6 sm:grid-cols-2">
        <TextField label="Current password" type="password" autoComplete="current-password" value={values.current} onChange={set('current')} className="sm:col-span-2 sm:w-[calc(50%-0.5rem)]" />
        <TextField label="New password" type="password" autoComplete="new-password" value={values.next} onChange={set('next')} />
        <TextField
          label="New password again"
          type="password"
          autoComplete="new-password"
          value={values.again}
          onChange={set('again')}
          note={mismatch ? <span className="text-rose-700 dark:text-rose-400">The passwords don't match.</span> : undefined}
        />
        <div className="sm:col-span-2">
          <PillButton type="submit" primary busy={updatePassword.isPending} disabled={!ready} data-testid="settings-password-save">
            Change password
          </PillButton>
        </div>
      </form>
    </Panel>
  );
}
