const VIEWPORT_UNIT = /(\b\d+(?:\.\d+)?|\.\d+)[sdl]?v(?:h|w|b|i|min|max)\b/gi;
/** One hundredth of an ordinary screen, in pixels. */
const HUNDREDTH = 8;

const fixUnits = (css: string) => css.replace(VIEWPORT_UNIT, (_, amount: string) => `${Number(amount) * HUNDREDTH}px`);

/**
 * Sizes that follow the window become fixed ones. The frame on the canvas is as tall as its content,
 * so content as tall as the frame would make both grow for ever.
 */
export function holdStill(body: HTMLElement) {
  body.querySelectorAll('style').forEach((node) => { node.textContent = fixUnits(node.textContent ?? ''); });
  body.querySelectorAll('[style]').forEach((node) => node.setAttribute('style', fixUnits(node.getAttribute('style'))));
  for (const page of [body, body.ownerDocument.documentElement]) {
    page.style.setProperty('height', 'auto', 'important');
    page.style.setProperty('min-height', '0', 'important');
  }
}
