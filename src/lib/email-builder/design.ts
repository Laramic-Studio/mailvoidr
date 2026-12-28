/** True for a design made in our editor, false for one from the older Unlayer editor. */
export const isBuilderDesign = (design: unknown): boolean =>
  typeof design === 'object' && design !== null && (design as { editor?: unknown }).editor === 'mailvoidr';
