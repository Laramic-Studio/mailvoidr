import { useEffect, useState } from 'react';
import { useSwapBlur } from '@/components/avara/motion';
import { PillTabs } from '@/components/avara/PillTabs';
import { blockLabel } from '../blocks';
import { useBuilder } from '../builder-context';
import { BlockSettings } from './BlockSettings';
import { StyleSettings } from './StyleSettings';

type Tab = 'block' | 'style';

/** The right panel: the selected block, or the style of the whole email. It follows what is selected. */
export function SettingsPanel() {
  const { selected } = useBuilder();
  const [tab, setTab] = useState<Tab>('style');
  const selectedId = selected?.id;
  const bodyRef = useSwapBlur<HTMLDivElement>(`${tab}:${selectedId}`);

  useEffect(() => setTab(selectedId ? 'block' : 'style'), [selectedId]);

  const tabs = [{ value: 'block', label: selected ? blockLabel(selected) : 'Block' }, { value: 'style', label: 'Style' }];

  return (
    <>
      <div className="shrink-0 p-3">
        <PillTabs fullWidth label="Settings for" items={tabs} value={tab} onChange={(next) => setTab(next as Tab)} />
      </div>
      <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto px-4 pb-5 pt-1">
        {tab === 'style' && <StyleSettings />}
        {tab === 'block' && selected && <div className="space-y-2.5 pt-1"><BlockSettings key={selected.id} block={selected} /></div>}
        {tab === 'block' && !selected && <p className="px-6 py-10 text-center text-[13px] text-muted-foreground">Click anything in the email to change it.</p>}
      </div>
    </>
  );
}
