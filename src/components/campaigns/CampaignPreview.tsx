import { useState } from 'react';
import { Panel } from '@/components/avara/Panel';
import { PillTabs } from '@/components/avara/PillTabs';
import { EmailFrame } from '@/components/email/EmailFrame';
import type { Campaign } from '@/types/newsletter';

const WIDTHS = [{ value: 'desktop', label: 'Computer' }, { value: 'mobile', label: 'Phone' }];

/** The saved email. Merge tags show as written, because each reader gets their own. */
export function CampaignPreview({ campaign }: { campaign: Campaign }) {
  const [width, setWidth] = useState('desktop');
  if (!campaign.html) return null;

  return (
    <Panel title="Email" action={<PillTabs label="Preview width" items={WIDTHS} value={width} onChange={setWidth} testId="campaign-preview" />}>
      <div className="px-4 pb-4">
        <EmailFrame html={campaign.html} narrow={width === 'mobile'} className="h-[560px]" />
      </div>
    </Panel>
  );
}
