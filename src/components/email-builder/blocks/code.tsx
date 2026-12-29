import { TextField } from '@/components/avara/TextField';
import { FONTS, cornerOf, tint } from '@/lib/email-builder/theme';
import { AlignField } from '../settings/AlignField';
import { ALIGN_MARGIN, type BlockParts } from './contract';

export const code: BlockParts<'code'> = {
  label: 'Login or promo code',
  View: ({ block, theme }) => (
    <div style={{ display: 'table', maxWidth: '100%', margin: ALIGN_MARGIN[block.align], padding: '18px 28px', borderRadius: cornerOf(theme), background: tint(theme), color: theme.text, fontFamily: FONTS.mono.stack, fontSize: 30, lineHeight: 1.2, fontWeight: 700, letterSpacing: 6 }}>
      {block.value || '\u00a0'}
    </div>
  ),
  Settings: ({ block, set }) => (
    <>
      <TextField label="Code" value={block.value} onChange={(value) => set({ value })} note="Use {{code}} to fill it in when you send." />
      <AlignField value={block.align} onChange={(align) => set({ align })} />
    </>
  ),
};
