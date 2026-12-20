import { Link } from 'react-router-dom';
import { Facts } from '@/components/avara/Facts';
import { Panel } from '@/components/avara/Panel';
import type { CampaignBuilderState } from '@/hooks/useCampaignBuilder';

/** What the law needs at the bottom of the email, and whether it is there. */
export function FooterPanel({ footer }: { footer: CampaignBuilderState['facts']['footer'] }) {
  const address = !footer.needsAddress ? (
    'Not needed'
  ) : footer.addressInEmail ? (
    'In your email'
  ) : footer.hasAddress ? (
    'We add it'
  ) : (
    <Link to="/dashboard/settings?section=newsletters" className="text-amber-700 hover:underline dark:text-amber-400">Missing, add it</Link>
  );

  return (
    <Panel title="Footer" description={footer.needsAddress ? 'People in the United States must see your mailing address.' : undefined}>
      <Facts rows={[['Unsubscribe link', footer.hasUnsubscribe ? 'In your email' : 'We add it'], ['Mailing address', address]]} />
    </Panel>
  );
}
