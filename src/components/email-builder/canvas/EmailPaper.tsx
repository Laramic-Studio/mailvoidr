import type { CSSProperties, ReactNode } from 'react';
import { SOFT } from '@/components/avara/styles';
import { FONTS, LAYOUT, edgesOf } from '@/lib/email-builder/theme';
import type { EmailDocument } from '@/lib/email-builder/types';
import { cn } from '@/lib/utils';

/** The sheet the email is written on. */
export function EmailPaper({ doc: { theme, blocks }, width, children }: { doc: EmailDocument; width: number; children: ReactNode }) {
  const { top, bottom } = edgesOf(blocks);
  const style = {
    '--email-accent': theme.accent,
    '--email-ink': theme.text,
    '--email-surface': theme.surface,
    width,
    maxWidth: '100%',
    background: theme.surface,
    borderRadius: theme.radius,
    padding: `${top}px ${LAYOUT.side}px ${bottom}px`,
    fontFamily: FONTS[theme.font].stack,
  } as CSSProperties;
  return <div className={cn('mx-auto transition-[width,border-radius,background-color] duration-500 motion-reduce:transition-none', SOFT)} style={style}>{children}</div>;
}
