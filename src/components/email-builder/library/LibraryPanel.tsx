import { useState } from 'react';
import { PillTabs } from '@/components/avara/PillTabs';
import { SearchField } from '@/components/avara/SearchField';
import { searchLibrary } from '@/lib/email-builder/library';
import { SECTIONS } from '@/lib/email-builder/sections';
import { BlockTile } from './BlockTile';
import { SectionCard } from './SectionCard';

const TABS = [{ value: 'blocks', label: 'Blocks' }, { value: 'sections', label: 'Sections' }];

/** The left panel. Click to add below the selected block, or drag into place. */
export function LibraryPanel({ onAdded }: { onAdded: () => void }) {
  const [tab, setTab] = useState('blocks');
  const [query, setQuery] = useState('');
  const groups = searchLibrary(query);

  return (
    <>
      <div className="shrink-0 space-y-2 p-3">
        <PillTabs fullWidth label="What to add" items={TABS} value={tab} onChange={setTab} testId="library-tab" />
        {tab === 'blocks' && <SearchField value={query} onChange={setQuery} placeholder="Search blocks" />}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {tab === 'blocks' && groups.map(({ group, items }) => (
          <section key={group} aria-label={group} className="pb-3">
            <h3 className="px-2 pb-1.5 pt-2 text-[12.5px] font-normal tracking-normal text-muted-foreground">{group}</h3>
            <div className="grid grid-cols-2 gap-1">
              {items.map((item) => <BlockTile key={item.id} item={item} onAdded={onAdded} />)}
            </div>
          </section>
        ))}
        {tab === 'blocks' && groups.length === 0 && <p className="px-4 py-10 text-center text-[13px] text-muted-foreground">Nothing called “{query}”.</p>}
        {tab === 'sections' && <div className="space-y-3 pt-1">{SECTIONS.map((section) => <SectionCard key={section.id} section={section} onAdded={onAdded} />)}</div>}
      </div>
    </>
  );
}
