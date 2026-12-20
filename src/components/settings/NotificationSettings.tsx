import { Panel } from '@/components/avara/Panel';
import { Switch } from '@/components/ui/switch';
import { useSettingsMutations } from '@/hooks/useSettings';
import { report } from '@/lib/report';
import type { NotificationPreferences, SettingsSnapshot } from '@/types';
import { SettingRow } from './SettingRow';

const ROWS: [keyof NotificationPreferences, string, string][] = [
  ['deliverability_alerts', 'Sending alerts', 'Delivery rate drops below 95%, or a webhook keeps failing'],
  ['billing_alerts', 'Usage alerts', 'At 80% and 100% of your monthly limits'],
  ['weekly_digest', 'Weekly summary', 'Emails sent, delivered and bounced, every Monday'],
  ['new_invitations', 'Team changes', 'When someone accepts an invite'],
  ['onboarding_tips', 'Getting started tips', 'A few short emails while you set up'],
  ['product_updates', 'Product updates', 'New features and changelog'],
];

/** Which emails we send you. Each switch saves on its own. */
export function NotificationSettings({ settings }: { settings: SettingsSnapshot }) {
  const { updateNotifications } = useSettingsMutations();
  // While a change saves, show it; afterwards the server's answer is already in `settings`.
  const prefs = { ...settings.notifications, ...(updateNotifications.isPending ? updateNotifications.variables : {}) };

  const change = (key: keyof NotificationPreferences, on: boolean) =>
    void report(() => updateNotifications.mutateAsync({ ...prefs, [key]: on }), 'Notifications saved.', 'Could not save your notifications.');

  return (
    <Panel title="Emails you get from us" description="Security, payment and domain problems are always sent.">
      <div className="pb-2">
        {ROWS.map(([key, title, description]) => (
          <SettingRow key={key} title={title} description={description}>
            <Switch
              aria-label={title}
              data-testid={`toggle-${title.toLowerCase().replace(/\s+/g, '-')}`}
              checked={prefs[key]}
              disabled={updateNotifications.isPending}
              onCheckedChange={(on) => change(key, on)}
            />
          </SettingRow>
        ))}
      </div>
    </Panel>
  );
}
