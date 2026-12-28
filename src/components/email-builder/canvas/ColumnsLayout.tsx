import type { CSSProperties, ReactNode } from 'react';
import { COLUMN_WIDTHS, LAYOUT, backgroundColor, cornerOf, isBand, themeOn } from '@/lib/email-builder/theme';
import type { Block, ColumnsBlock, EmailTheme } from '@/lib/email-builder/types';

/** Columns side by side, or on top of each other on a phone. `children` draws one column. */
export function ColumnsLayout({ block, theme, stacked, children }: {
  block: ColumnsBlock;
  theme: EmailTheme;
  stacked: boolean;
  children: (column: number, theme: EmailTheme) => ReactNode;
}) {
  const background = backgroundColor(theme, block.background);
  const card = background !== '' && !isBand(block);
  const inner = themeOn(theme, background);
  const widths = COLUMN_WIDTHS[block.layout];
  const gutter = widths.length > 1 ? LAYOUT.gutter : 0;
  const colors = { '--email-accent': inner.accent, '--email-ink': inner.text, '--email-surface': inner.surface } as CSSProperties;

  return (
    <div className={stacked ? undefined : 'flex'} style={colors}>
      {widths.map((width, i) => (
        <div key={i} className="min-w-0" style={{ width: stacked ? '100%' : `${width}%`, padding: `0 ${gutter}px` }}>
          {card ? <div style={{ background, borderRadius: cornerOf(theme), padding: LAYOUT.card }}>{children(i, inner)}</div> : children(i, inner)}
        </div>
      ))}
    </div>
  );
}

/** Padding around a block. A band also reaches the edges of the email and rounds its corners there. */
export function blockSpacing(block: Block, theme: EmailTheme, ends: { first: boolean; last: boolean }): CSSProperties {
  if (!isBand(block)) return { padding: `${block.space}px 0` };
  const top = ends.first ? theme.radius : 0;
  const bottom = ends.last ? theme.radius : 0;
  return {
    margin: `0 -${LAYOUT.side}px`,
    padding: `${block.space}px ${LAYOUT.side}px`,
    background: backgroundColor(theme, block.background),
    borderRadius: `${top}px ${top}px ${bottom}px ${bottom}px`,
  };
}
