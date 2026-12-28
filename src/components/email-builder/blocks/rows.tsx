import { SwitchRow } from '@/components/signup-forms/SwitchRow';
import { hairline } from '@/lib/email-builder/theme';
import { ItemsField } from '../settings/ItemsField';
import type { BlockParts } from './contract';

export const rows: BlockParts<'rows'> = {
  label: 'Order lines',
  View: ({ block, theme }) => (
    <div style={{ color: theme.text, fontSize: 15, lineHeight: 1.5 }}>
      {block.items.map((item, i) => {
        const last = i === block.items.length - 1;
        return (
          <div key={i} className="flex justify-between gap-4" style={{ padding: '10px 0', borderBottom: last ? undefined : `1px solid ${hairline(theme)}`, fontWeight: last && block.total ? 700 : 400 }}>
            <span>{item.label}</span>
            <span>{item.value}</span>
          </div>
        );
      })}
    </div>
  ),
  Settings: ({ block, set }) => (
    <>
      <ItemsField
        items={block.items}
        first={{ key: 'label', placeholder: 'Name' }}
        second={{ key: 'value', placeholder: 'Amount' }}
        blank={{ label: '', value: '' }}
        onChange={(items) => set({ items })}
      />
      <SwitchRow label="Bold last line" checked={block.total} onChange={(total) => set({ total })} />
    </>
  ),
};
