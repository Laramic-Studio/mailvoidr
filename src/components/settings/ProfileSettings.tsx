import { Panel } from '@/components/avara/Panel';
import { PillButton } from '@/components/avara/PillButton';
import { TextField } from '@/components/avara/TextField';
import { FormSelect } from '@/components/form/FormSelect';
import { useProfileForm } from '@/hooks/useProfileForm';
import { zoneOptions } from '@/lib/time-zones';
import type { SettingsSnapshot } from '@/types';
import { PhotoRow } from './PhotoRow';

export function ProfileSettings({ settings }: { settings: SettingsSnapshot }) {
  const { profile } = settings;
  const { values, set, save, saving, canSave } = useProfileForm(profile);

  return (
    <Panel title="Profile" description="How you appear to your team">
      <PhotoRow profile={profile} />
      <form onSubmit={save} className="grid gap-4 border-t border-foreground/[0.06] px-6 py-5 sm:grid-cols-2">
        <TextField label="Full name" autoComplete="name" value={values.name} onChange={set('name')} />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={set('email')}
          note={
            !profile.email_verified ? (
              <span className="text-amber-700 dark:text-amber-400">Not verified yet. Check your inbox for our email.</span>
            ) : values.email !== profile.email ? (
              'You will need to verify the new address.'
            ) : undefined
          }
        />
        <div className="text-[13px]">
          <p className="mb-1.5">Time zone</p>
          <FormSelect ariaLabel="Time zone" value={values.timezone} onValueChange={set('timezone')} options={zoneOptions(profile.timezone ?? 'UTC')} />
        </div>
        <div className="sm:col-span-2">
          <PillButton type="submit" primary busy={saving} disabled={!canSave} data-testid="settings-profile-save">
            Save profile
          </PillButton>
        </div>
      </form>
    </Panel>
  );
}
