import { muted, tint } from '@/lib/email-builder/theme';
import { HtmlBlockEditor } from '../html/HtmlBlockEditor';
import { OwnHtmlFrame } from '../html/OwnHtmlFrame';
import type { BlockParts } from './contract';

export const html: BlockParts<'html'> = {
  label: 'HTML',
  View: ({ block, theme }) =>
    block.code.trim()
      ? <OwnHtmlFrame code={block.code} theme={theme} />
      : <div className="grid min-h-24 place-items-center rounded-lg px-3 text-center text-[13px]" style={{ background: tint(theme), color: muted(theme) }}>Your HTML shows here</div>,
  Settings: ({ block, set }) => <HtmlBlockEditor code={block.code} onChange={(code) => set({ code })} />,
};
