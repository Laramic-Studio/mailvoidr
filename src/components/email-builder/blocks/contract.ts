import type { FC } from 'react';
import type { EmailTheme, LeafOf, LeafType } from '@/lib/email-builder/types';

/** What typing on the email can do. Left out, the block is only a picture of itself. */
export interface BlockEditing<T extends LeafType> {
  /** Takes the caret when it appears. */
  focused: boolean;
  onChange: (values: Partial<LeafOf<T>>) => void;
  onEnter: () => void;
  onSlash: () => void;
  onEraseEmpty: () => void;
}

export interface BlockViewProps<T extends LeafType> {
  block: LeafOf<T>;
  theme: EmailTheme;
  editing?: BlockEditing<T>;
}

export interface BlockSettingsProps<T extends LeafType> {
  block: LeafOf<T>;
  theme: EmailTheme;
  set: (values: Partial<LeafOf<T>>) => void;
}

/** The two faces of a block. `View` must match the block's MJML in `lib/email-builder/blocks`. */
export interface BlockParts<T extends LeafType> {
  label: string;
  View: FC<BlockViewProps<T>>;
  /** Space above and below is added for every block, so leave it out here. */
  Settings: FC<BlockSettingsProps<T>>;
}

/** Puts a block with its own width to the left, middle or right. */
export const ALIGN_MARGIN = { left: '0 auto 0 0', center: '0 auto', right: '0 0 0 auto' };
