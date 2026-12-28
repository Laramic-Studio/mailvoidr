/** True for a design this editor can open. Emails from before it have another kind, or none. */
export const isBuilderDesign = (design: unknown): boolean =>
  typeof design === 'object' && design !== null && (design as { editor?: unknown }).editor === 'mailvoidr';
