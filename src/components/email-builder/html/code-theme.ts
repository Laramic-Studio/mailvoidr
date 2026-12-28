import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { EditorView } from '@codemirror/view';
import { tags } from '@lezer/highlight';

/** The colours of the code, light and dark. The code editor's own colours point at these. */
export const CODE_COLOURS =
  '[--code-tag:#1d4ed8] [--code-name:#8a4b08] [--code-value:#a1305f] [--code-quiet:#71717a] dark:[--code-tag:#93b4ff] dark:[--code-name:#e3b574] dark:[--code-value:#f2a0c0] dark:[--code-quiet:#8b8b93]';

const look = EditorView.theme({
  '&': { height: '100%', fontSize: '12.5px', backgroundColor: 'transparent', color: 'hsl(var(--foreground))' },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--font-code)', lineHeight: '1.7' },
  '.cm-content': { padding: '14px 0', caretColor: 'hsl(var(--foreground))' },
  '.cm-cursor': { borderLeftColor: 'hsl(var(--foreground))' },
  '.cm-gutters': { backgroundColor: 'transparent', border: 'none', color: 'var(--code-quiet)', paddingLeft: '8px' },
  '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'hsl(var(--foreground) / 0.035)' },
  '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground': { backgroundColor: 'hsl(var(--foreground) / 0.13)' },
  '.cm-panels, .cm-tooltip': { backgroundColor: 'hsl(var(--popover))', color: 'hsl(var(--popover-foreground))', borderColor: 'hsl(var(--border))' },
  '.cm-tooltip-autocomplete > ul > li[aria-selected]': { backgroundColor: 'hsl(var(--foreground) / 0.1)', color: 'inherit' },
  '.cm-textfield, .cm-button': { backgroundImage: 'none', backgroundColor: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'inherit' },
});

const colours = HighlightStyle.define([
  { tag: [tags.tagName, tags.keyword], color: 'var(--code-tag)' },
  { tag: [tags.attributeName, tags.propertyName, tags.className], color: 'var(--code-name)' },
  { tag: [tags.attributeValue, tags.string, tags.number, tags.color, tags.unit], color: 'var(--code-value)' },
  { tag: [tags.comment, tags.angleBracket, tags.punctuation, tags.documentMeta], color: 'var(--code-quiet)' },
]);

export const codeTheme = [look, syntaxHighlighting(colours)];
