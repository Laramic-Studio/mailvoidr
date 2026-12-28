const RENAME: Record<string, string> = { B: 'strong', I: 'em', DIV: 'p' };
const ALLOWED = new Set(['p', 'br', 'strong', 'em', 'u', 'a', 'ul', 'ol', 'li']);
const DROPPED = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'TEMPLATE', 'SVG', 'MATH', 'TITLE', 'NOSCRIPT']);

/**
 * A web, mail or phone address, or one that starts with a variable. Anything else becomes empty, such as
 * "{{x}}javascript:…", which would turn into a script address when x is blank.
 */
export function safeLink(value: unknown): string {
  const link = typeof value === 'string' ? value.trim() : '';
  return /^(https?:\/\/|mailto:|tel:|\{\{\s*[\w.-]+\s*\}\}(?![^/?#]*:))/i.test(link) ? link : '';
}

/** Adds https:// when someone types "example.com". */
export function completeLink(value: string): string {
  const link = value.trim();
  if (!link || safeLink(link)) return link;
  if (/^[^\s@/:]+@[^\s@/:]+\.[^\s@/:]+$/.test(link)) return `mailto:${link}`;
  return /^[^\s:]+\.[^\s:]+/.test(link) ? `https://${link}` : '';
}

function copyChildren(from: Node, to: Node, doc: Document) {
  from.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      to.appendChild(doc.createTextNode(node.textContent ?? ''));
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE || DROPPED.has(node.nodeName.toUpperCase())) return;
    const name = RENAME[node.nodeName] ?? node.nodeName.toLowerCase();
    const link = name === 'a' ? safeLink((node as Element).getAttribute('href')) : '';
    if (!ALLOWED.has(name) || (name === 'a' && !link)) {
      copyChildren(node, to, doc);
      return;
    }
    const clean = doc.createElement(name);
    if (link) clean.setAttribute('href', link);
    copyChildren(node, clean, doc);
    to.appendChild(clean);
  });
}

/**
 * Keeps only simple formatting. Templates can come from other people through the
 * marketplace, so nothing reaches the page or an email without passing here.
 */
export function sanitizeRichText(html: string): string {
  const source = new DOMParser().parseFromString(html, 'text/html');
  const clean = document.implementation.createHTMLDocument('');
  copyChildren(source.body, clean.body, clean);
  return clean.body.innerHTML;
}

/** Text with no words and no line breaks in it. */
export const isBlankHtml = (html: string) => !html.replace(/<[^>]*>|&nbsp;/g, '').trim();

export const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** ` href="…"` for a safe address, or '' so that a bad or missing one leaves no link. */
export function hrefAttribute(href: string): string {
  const safe = safeLink(href);
  return safe ? ` href="${escapeHtml(safe)}"` : '';
}
