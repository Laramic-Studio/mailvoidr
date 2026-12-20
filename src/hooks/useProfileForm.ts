import { useState, type FormEvent } from 'react';
import { useSettingsMutations } from '@/hooks/useSettings';
import { report } from '@/lib/report';
import type { SettingsSnapshot } from '@/types';

/** Name, email and time zone. Only edited fields are held, so a refresh never overwrites typing. */
export function useProfileForm(profile: SettingsSnapshot['profile']) {
  const { updateProfile } = useSettingsMutations();
  const [edits, setEdits] = useState<Partial<Record<'name' | 'email' | 'timezone', string>>>({});
  const values = { name: profile.name, email: profile.email, timezone: profile.timezone ?? 'UTC', ...edits };
  const changed = values.name !== profile.name || values.email !== profile.email || values.timezone !== (profile.timezone ?? 'UTC');

  async function save(event: FormEvent) {
    event.preventDefault();
    const { name, email, timezone } = values;
    if (await report(() => updateProfile.mutateAsync({ name: name.trim(), email: email.trim().toLowerCase(), timezone }), 'Profile saved.', 'Could not save your profile.')) setEdits({});
  }

  return {
    values,
    set: (field: keyof typeof values) => (value: string) => setEdits((current) => ({ ...current, [field]: value })),
    save,
    saving: updateProfile.isPending,
    canSave: changed && values.name.trim() !== '' && values.email.trim() !== '' && !updateProfile.isPending,
  };
}
