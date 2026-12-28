import { leafToMjml } from './blocks';
import { cardWidth, type RenderContext } from './blocks/spec';
import { escapeHtml } from './sanitize';
import { COLUMN_WIDTHS, FONTS, LAYOUT, backgroundColor, cornerOf, edgesOf, isBand, themeOn } from './theme';
import type { ColumnsBlock, EmailDocument, EmailTheme, LeafBlock } from './types';

/*
 * Writes the email as MJML, which `compile.ts` turns into HTML for mail apps.
 * `components/email-builder/canvas` draws the same thing on screen, so change both together.
 */

const leaves = (blocks: LeafBlock[], context: RenderContext) => blocks.map((block) => leafToMjml(block, context)).join('');

const section = (background: string, padding: string, content: string) => `<mj-section background-color="${background}" padding="${padding}">${content}</mj-section>`;

/** Leaves that follow each other share one section. */
function leafSection(blocks: LeafBlock[], theme: EmailTheme): string {
  const content = leaves(blocks, { theme, width: theme.width - LAYOUT.side * 2, side: 0 });
  return content ? section(theme.surface, `0 ${LAYOUT.side}px`, `<mj-column>${content}</mj-column>`) : '';
}

function columnsSection(block: ColumnsBlock, theme: EmailTheme): string {
  const background = backgroundColor(theme, block.background);
  const band = isBand(block);
  const card = background !== '' && !band;
  const widths = COLUMN_WIDTHS[block.layout];
  const gutter = widths.length > 1 ? LAYOUT.gutter : 0;
  const innerTheme = themeOn(theme, background);
  const cardLook = card ? ` inner-background-color="${background}" inner-border-radius="${cornerOf(theme)}px"` : '';
  const cardEdge = card ? `<mj-spacer height="${LAYOUT.card}px" />` : '';

  const columns = block.columns.map((children, i) => {
    const room = ((theme.width - LAYOUT.side * 2) * widths[i]) / 100 - gutter * 2;
    const content = leaves(children, { theme: innerTheme, width: card ? cardWidth(room) : room, side: card ? LAYOUT.card : 0 });
    return `<mj-column width="${widths[i]}%" padding="0 ${gutter}px" vertical-align="top"${cardLook}>${cardEdge}${content}${cardEdge}</mj-column>`;
  });
  return section(band ? background : theme.surface, `${block.space}px ${LAYOUT.side}px`, columns.join(''));
}

function sections({ blocks, theme }: EmailDocument): string {
  const out: string[] = [];
  let run: LeafBlock[] = [];
  const endRun = () => {
    out.push(leafSection(run, theme));
    run = [];
  };
  for (const block of blocks) {
    if (block.type !== 'columns') {
      run.push(block);
      continue;
    }
    endRun();
    out.push(columnsSection(block, theme));
  }
  endRun();
  return out.join('') || section(theme.surface, '0', '<mj-column></mj-column>');
}

export function toMjml(document: EmailDocument): string {
  const { theme, blocks, previewText } = document;
  const { top, bottom } = edgesOf(blocks);
  const margin = `<mj-section padding="0"><mj-column><mj-spacer height="${LAYOUT.edge}px" /></mj-column></mj-section>`;
  const preview = previewText.trim() ? `<mj-preview>${escapeHtml(previewText)}</mj-preview>` : '';
  return (
    `<mjml><mj-head>${preview}<mj-attributes><mj-all font-family="${FONTS[theme.font].stack}" /></mj-attributes></mj-head>` +
    `<mj-body background-color="${theme.background}" width="${theme.width}px">${margin}` +
    `<mj-wrapper background-color="${theme.surface}" border-radius="${theme.radius}px" padding="${top}px 0 ${bottom}px">${sections(document)}</mj-wrapper>` +
    `${margin}</mj-body></mjml>`
  );
}
