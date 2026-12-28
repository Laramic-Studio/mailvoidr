import { completeLink } from '@/lib/email-builder/sanitize';
import { muted } from '@/lib/email-builder/theme';
import { AlignField } from '../settings/AlignField';
import { ItemsField } from '../settings/ItemsField';
import type { BlockParts } from './contract';

export const links: BlockParts<'links'> = {
  label: 'Links',
  View: ({ block, theme }) => (
    <div style={{ textAlign: block.align, color: muted(theme), fontSize: 14, lineHeight: 1.7 }}>
      {block.items.filter((item) => item.label.trim()).map((item, i) => (
        <span key={i}>
          {i > 0 && <>&nbsp; · &nbsp;</>}
          <span className={item.href ? 'underline' : undefined}>{item.label}</span>
        </span>
      ))}
    </div>
  ),
  Settings: ({ block, set }) => (
    <>
      <ItemsField
        items={block.items}
        first={{ key: 'label', placeholder: 'Name' }}
        second={{ key: 'href', placeholder: 'Link', finish: completeLink }}
        blank={{ label: '', href: '' }}
        onChange={(items) => set({ items })}
      />
      <AlignField value={block.align} onChange={(align) => set({ align })} />
    </>
  ),
};
