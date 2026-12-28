const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

export const isColor = (value: unknown): value is string => typeof value === 'string' && HEX.test(value);

function channels(hex: string): number[] {
  const full = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, '$&$&') : hex;
  return [1, 3, 5].map((at) => parseInt(full.slice(at, at + 2), 16));
}

function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((value) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** From 1 (the same) to 21 (black on white). Reading text needs 4.5. */
export function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** Near-black or white, whichever reads better on the colour. */
export const readableOn = (hex: string): string => (contrast(hex, '#111111') >= contrast(hex, '#FFFFFF') ? '#111111' : '#FFFFFF');

/** `amount` of `over` mixed into `base`. Solid, because mail apps handle see-through colours badly. */
export function mix(base: string, over: string, amount: number): string {
  const from = channels(base);
  const to = channels(over);
  return `#${from.map((value, i) => Math.round(value + (to[i] - value) * amount).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}
