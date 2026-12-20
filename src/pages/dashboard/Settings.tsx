import { useSearchParams } from 'react-router-dom';
import { PillTabs } from '@/components/avara/PillTabs';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { PageHeader } from '@/components/PageHeader';
import { QueryErrorState } from '@/components/QueryErrorState';
import { NewsletterSettings } from '@/components/settings/NewsletterSettings';
import { NotificationSettings } from '@/components/settings/NotificationSettings';
import { ProfileSettings } from '@/components/settings/ProfileSettings';
import { SecuritySettings } from '@/components/settings/SecuritySettings';
import { SettingsSkeleton } from '@/components/settings/SettingsSkeleton';
import { WorkspaceSettings } from '@/components/settings/WorkspaceSettings';
import { useSettings } from '@/hooks/useSettings';

const SECTIONS = {
  profile: { label: 'Profile', View: ProfileSettings },
  security: { label: 'Security', View: SecuritySettings },
  notifications: { label: 'Notifications', View: NotificationSettings },
  workspace: { label: 'Workspace', View: WorkspaceSettings },
  newsletters: { label: 'Campaigns', View: NewsletterSettings },
};

type Section = keyof typeof SECTIONS;

const TABS = Object.entries(SECTIONS).map(([value, { label }]) => ({ value, label }));

export default function Settings() {
  const [params, setParams] = useSearchParams();
  const asked = params.get('section') ?? '';
  const section = TABS.some((tab) => tab.value === asked) ? (asked as Section) : 'profile';
  const { View } = SECTIONS[section];
  const { data, isError, error, refetch, isFetching } = useSettings();

  return (
    <DashboardLayout>
      <PageHeader title="Settings" description="Your account, and how this workspace works." />
      <div className="mb-5">
        <PillTabs testId="settings-nav" label="Settings section" items={TABS} value={section} onChange={(value) => setParams({ section: value }, { replace: true })} />
      </div>
      <div className="max-w-3xl space-y-4 lg:space-y-5">
        {data ? <View settings={data} /> : isError ? <QueryErrorState framed error={error} subject="your settings" onRetry={() => void refetch()} retrying={isFetching} /> : <SettingsSkeleton />}
      </div>
    </DashboardLayout>
  );
}
