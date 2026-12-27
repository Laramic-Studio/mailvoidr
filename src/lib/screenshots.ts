export const MAX_SCREENSHOTS = 3;
export const SCREENSHOT_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_BYTES = 5 * 1024 * 1024;

/** Adds files to the ones already picked, and says why when some are left out. */
export function addScreenshots(current: File[], added: File[]): { images: File[]; problem?: string } {
  const usable = added.filter((file) => SCREENSHOT_TYPES.includes(file.type) && file.size <= MAX_BYTES);
  const images = [...current, ...usable].slice(0, MAX_SCREENSHOTS);

  if (added.some((file) => !SCREENSHOT_TYPES.includes(file.type))) return { images, problem: 'Choose JPEG, PNG, WebP or GIF images.' };
  if (usable.length < added.length) return { images, problem: 'Each screenshot must be 5 MB or smaller.' };
  if (current.length + usable.length > MAX_SCREENSHOTS) return { images, problem: `You can add up to ${MAX_SCREENSHOTS} screenshots.` };
  return { images };
}
