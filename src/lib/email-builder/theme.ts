import { contrast, mix, readableOn } from './color';
import type { Block, BoxBackground, ColumnLayout, ColumnsBlock, EmailTheme, FontKey } from './types';

/** Fonts that every mail app already has. */
export const FONTS: Record<FontKey, { label: string; stack: string }> = {
  sans: { label: 'Helvetica', stack: 'Helvetica, Arial, sans-serif' },
  serif: { label: 'Georgia', stack: "Georgia, 'Times New Roman', serif" },
  verdana: { label: 'Verdana', stack: 'Verdana, Geneva, sans-serif' },
  trebuchet: { label: 'Trebuchet', stack: "'Trebuchet MS', Tahoma, sans-serif" },
  mono: { label: 'Courier', stack: "'Courier New', Courier, monospace" },
};

type PaletteColors = Pick<EmailTheme, 'background' | 'surface' | 'text' | 'accent'>;

/** Colour sets that change the whole email in one click. The first is the default. */
export const PALETTES: { name: string; colors: PaletteColors }[] = [
  { name: 'Ink', colors: { background: '#F0F0EE', surface: '#FFFFFF', text: '#1A1A19', accent: '#1A1A19' } },
  { name: 'Sea', colors: { background: '#EAF0F5', surface: '#FFFFFF', text: '#15222E', accent: '#1257A8' } },
  { name: 'Clay', colors: { background: '#F4ECE4', surface: '#FFFBF7', text: '#33231A', accent: '#A8441E' } },
  { name: 'Plum', colors: { background: '#F1EAF0', surface: '#FFFFFF', text: '#291B28', accent: '#7A2A63' } },
  { name: 'Moss', colors: { background: '#EEF0E8', surface: '#FFFFFF', text: '#20251B', accent: '#45602B' } },
  { name: 'Night', colors: { background: '#0E0F10', surface: '#1A1B1D', text: '#EDEDEC', accent: '#F2C46D' } },
];

export const DEFAULT_THEME: EmailTheme = { ...PALETTES[0].colors, font: 'sans', width: 600, radius: 12 };

export const COLUMN_WIDTHS: Record<ColumnLayout, number[]> = {
  '100': [100],
  '50-50': [50, 50],
  '33-67': [33, 67],
  '67-33': [67, 33],
  '33-33-33': [33.33, 33.33, 33.33],
  '25-25-25-25': [25, 25, 25, 25],
};

/** Measurements shared by the canvas and the finished email, in pixels. Change them here only. */
export const LAYOUT = {
  /** Left and right of every block. */
  side: 32,
  /** Above the first block and below the last. */
  edge: 24,
  /** Each side of a column. */
  gutter: 8,
  /** Inside a coloured card. */
  card: 20,
};

export const hairline = (theme: EmailTheme) => mix(theme.surface, theme.text, 0.14);
export const tint = (theme: EmailTheme) => mix(theme.surface, theme.text, 0.05);
export const muted = (theme: EmailTheme) => mix(theme.surface, theme.text, 0.68);
export const cornerOf = (theme: EmailTheme) => Math.min(theme.radius, 20);

/** The colour of a box background, or '' for none. */
export function backgroundColor(theme: EmailTheme, background: BoxBackground): string {
  if (background === 'soft') return mix(theme.surface, theme.text, 0.06);
  if (background === 'strong') return theme.text;
  return background;
}

/** The theme for blocks on a coloured background. Text and links change when they could not be read on it. */
export function themeOn(theme: EmailTheme, background: string): EmailTheme {
  if (!background) return theme;
  const text = contrast(theme.text, background) >= 4.5 ? theme.text : readableOn(background);
  const accent = contrast(theme.accent, background) >= 3 ? theme.accent : text;
  return { ...theme, surface: background, text, accent };
}

/** A background that runs from edge to edge. */
export const isBand = (block: Block | undefined): block is ColumnsBlock => block?.type === 'columns' && block.bleed && block.background !== '';

/** Bands at the top or bottom of an email sit flush with its edge. */
export const edgesOf = (blocks: Block[]) => ({
  top: isBand(blocks[0]) ? 0 : LAYOUT.edge,
  bottom: isBand(blocks[blocks.length - 1]) ? 0 : LAYOUT.edge,
});
