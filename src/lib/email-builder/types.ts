/**
 * The shape of an email in the editor. This is what gets saved as `design_json`.
 *
 * An email is a list of blocks. Most are leaves, such as text or a button. A columns
 * block holds leaves side by side; with one column and a background it is a box.
 */
export type Align = 'left' | 'center' | 'right';

interface BlockBase {
  id: string;
  /** Space above and below, in pixels. */
  space: number;
}

/** An empty `color` anywhere means "follow the email's style". */
export interface HeadingBlock extends BlockBase { type: 'heading'; text: string; size: number; align: Align; color: string }
export interface TextBlock extends BlockBase { type: 'text'; html: string; size: number; align: Align; color: string }
export interface QuoteBlock extends BlockBase { type: 'quote'; text: string; author: string }
export interface ButtonBlock extends BlockBase {
  type: 'button';
  label: string;
  href: string;
  align: Align;
  /** Takes `width`. Otherwise the button is as wide as its words. */
  wide: boolean;
  /** Percent of the room it has. */
  width: number;
  /** Null follows the email's corners. */
  radius: number | null;
  color: string;
}
export interface CodeBlock extends BlockBase { type: 'code'; value: string; align: Align }
export interface LinksBlock extends BlockBase { type: 'links'; items: { label: string; href: string }[]; align: Align }
export interface ImageBlock extends BlockBase { type: 'image'; src: string; alt: string; href: string; width: number; radius: number; align: Align }
export interface VideoBlock extends BlockBase { type: 'video'; href: string; src: string; label: string; radius: number }
export interface ProgressBlock extends BlockBase { type: 'progress'; label: string; percent: number; color: string }
export interface RowsBlock extends BlockBase { type: 'rows'; items: { label: string; value: string }[]; total: boolean }
export interface DividerBlock extends BlockBase { type: 'divider'; color: string }
/** HTML someone wrote, kept as typed. `cleanOwnHtml` cleans it wherever it is shown or sent. */
export interface HtmlBlock extends BlockBase { type: 'html'; code: string }
export interface SpacerBlock extends BlockBase { type: 'spacer'; height: number }

export interface ColumnsBlock extends BlockBase {
  type: 'columns';
  layout: ColumnLayout;
  columns: LeafBlock[][];
  /** Colours each column as a card, or the whole row when `bleed` is on. Empty means none. */
  background: BoxBackground;
  /** Lets the background run to both edges of the email. */
  bleed: boolean;
}

/** `soft` and `strong` come from the email's style, so they change with it. Anything else is a colour. */
export type BoxBackground = '' | 'soft' | 'strong' | `#${string}`;

export type ColumnLayout = '100' | '50-50' | '33-67' | '67-33' | '33-33-33' | '25-25-25-25';

export type LeafBlock =
  | HeadingBlock | TextBlock | QuoteBlock | ButtonBlock | CodeBlock | LinksBlock
  | ImageBlock | VideoBlock | ProgressBlock | RowsBlock | DividerBlock | SpacerBlock | HtmlBlock;
export type LeafType = LeafBlock['type'];
export type LeafOf<T extends LeafType> = Extract<LeafBlock, { type: T }>;
export type Block = LeafBlock | ColumnsBlock;
export type BlockType = Block['type'];

export type FontKey = 'sans' | 'serif' | 'verdana' | 'trebuchet' | 'mono';

/** Colours and type for the whole email. */
export interface EmailTheme {
  /** Behind the email. */
  background: string;
  /** The email itself. */
  surface: string;
  text: string;
  /** Buttons and links. */
  accent: string;
  font: FontKey;
  width: number;
  radius: number;
}

export interface EmailDocument {
  editor: 'mailvoidr';
  version: 1;
  /** The line an inbox shows after the subject. */
  previewText: string;
  theme: EmailTheme;
  blocks: Block[];
}

/** A gap a block can go into: at the top level, or in one column of a columns block. */
export interface Place {
  parentId: string | null;
  column: number;
  index: number;
}
