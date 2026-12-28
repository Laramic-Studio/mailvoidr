import { LAYOUT } from '../theme';
import type { EmailTheme, LeafOf, LeafType } from '../types';

/** What a block needs to know about where it is in the finished email. */
export interface RenderContext {
  theme: EmailTheme;
  /** Room for the block, in pixels. */
  width: number;
  /** Padding left and right, used inside cards. */
  side: number;
}

/** The part of a block that has no screen: its starting values and its MJML. */
export interface BlockSpec<T extends LeafType> {
  defaults: () => Omit<LeafOf<T>, 'id' | 'type' | 'space'> & { space?: number };
  /** Returns '' when there is nothing worth sending, such as an image without a picture. */
  toMjml: (block: LeafOf<T>, context: RenderContext) => string;
}

export const padding = (block: { space: number }, { side }: RenderContext) => `padding="${block.space}px ${side}px"`;

export const cardWidth = (width: number) => width - LAYOUT.card * 2;
