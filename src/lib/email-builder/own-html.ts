import { isUnsafeAttribute } from './own-address';
import { escapeHtml } from './sanitize';
import { scopeCss } from './scope-css';

/*
 * HTML that people write inside an HTML block. It is saved as typed and cleaned each time it is shown or sent,
 * because a design can come from someone else through the marketplace.
 */

/** The second line holds tags whose content is read in different ways, which could hide a script. */
const REMOVED = 'script,iframe,object,embed,base,meta,link,title,' +
  'template,noscript,noembed,noframes,xmp,plaintext';

const PAGE_TAGS = /<!doctype[^<>]*>|<\/?(html|head|body)\b[^<>]*>/gi;
// Rows go back in after the cleaning, so nothing with a tag in it may wait.
const COMMENT_OR_ROWS = /<!--(?:-?>|[\s\S]*?(?:--!?>|$))|\{\{\{[^{}<>]+\}\}\}(?=\s*<)/g;
const WAITING_ROWS = /<!--own:(\{\{\{[^{}<>]+\}\}\})-->/g;

/** Words straight inside a table are moved out of it, so rows from a variable wait in a comment. */
const holdRows = (code: string) =>
  code.replace(COMMENT_OR_ROWS, (found, at: number) => {
    // An empty "<!-->" ends at once in a browser but not in every reader.
    if (/^<!---?>$/.test(found)) return '';
    if (found.startsWith('<!--')) return found.replace(/--!>$/, '-->');
    return /(^|>)\s*$/.test(code.slice(Math.max(0, at - 200), at)) ? `<!--own:${found}-->` : found;
  });

/** Takes out what no inbox runs and closes tags left open, so the code cannot break the email around it. */
function cleanBody(code: string): HTMLElement {
  const { body } = document.implementation.createHTMLDocument('');
  body.innerHTML = holdRows(code.replace(PAGE_TAGS, ''));
  body.querySelectorAll(REMOVED).forEach((node) => node.remove());
  body.querySelectorAll('*').forEach((node) => {
    for (const { name, value } of [...node.attributes]) if (isUnsafeAttribute(name, value)) node.removeAttribute(name);
  });
  return body;
}

const written = (body: HTMLElement) => body.innerHTML.replace(WAITING_ROWS, '$1').trim();

export const cleanOwnHtml = (code: string): string => written(cleanBody(code));

/** Styles for Outlook alone sit in a comment, where they are only text. */
const scopeOutlookStyles = (code: string, scope: string) =>
  code.replace(/<!--\[if[\s\S]*?(?:-->|$)/gi, (comment) =>
    comment.replace(/(<style\b[^<>]*>)([\s\S]*?)(?=<\/style>|$)/gi, (_, tag: string, css: string) => tag + scopeCss(css, scope)));

/** The cleaned HTML for a page it shares with other blocks. Its styles only reach what is inside it. */
export function cleanSharedHtml(code: string, blockId: string): string {
  const name = `own-${blockId.replace(/[^\w-]/g, '')}`;
  const scoped = scopeOutlookStyles(code, `.${name}`);
  const body = cleanBody(scoped);
  const styles = body.querySelectorAll('style');
  styles.forEach((node) => { node.textContent = scopeCss(node.textContent ?? '', `.${name}`); });
  const html = written(body);
  return html && (styles.length || scoped !== code) ? `<div class="${name}">${html}</div>` : html;
}

/** Holds the place of the HTML in the MJML, which could misread it. Typed text cannot make one: its quotes are escaped. */
export const ownHtmlTag = (html: string) => `<own-html code="${escapeHtml(encodeURIComponent(html.replace(/\p{Surrogate}/gu, '')))}"></own-html>`;

/** Puts the HTML back where its tags are. */
export const fillOwnHtml = (email: string) => email.replace(/<own-html code="([^"]*)"><\/own-html>/g, (_, code: string) => decodeURIComponent(code));
