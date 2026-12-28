/** The caret or selected words, if they are in editable text on the page. */
export function saveSelection(): Range | null {
  const selection = window.getSelection();
  if (!selection?.rangeCount) return null;
  const range = selection.getRangeAt(0);
  return hostOf(range) ? range.cloneRange() : null;
}

/** Puts the caret back after a menu or field took the focus. False when there is nowhere to put it. */
export function restoreSelection(range: Range | null): boolean {
  const host = range && hostOf(range);
  if (!host) return false;
  host.focus();
  const selection = window.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
  return true;
}

function hostOf(range: Range): HTMLElement | null {
  const node = range.commonAncestorContainer;
  const element = node instanceof Element ? node : node.parentElement;
  return element?.closest<HTMLElement>('[contenteditable="true"]') ?? null;
}

/** The link around the caret, if there is one. */
export function linkAt(range: Range | null): string {
  const node = range?.startContainer;
  const element = node instanceof Element ? node : node?.parentElement;
  return element?.closest('a')?.getAttribute('href') ?? '';
}
