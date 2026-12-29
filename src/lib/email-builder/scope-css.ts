/*
 * Keeps the styles of an HTML block inside that block. In a sent email every style rule reaches the whole page,
 * so `p { … }` becomes `.block p { … }`.
 */

const GROUPS = /^@(media|supports|layer|container)\b/i;
/** Deeper than any real stylesheet. What is nested further is left out. */
const MAX_DEPTH = 5;
const VARIABLE = /\{{2,3}[^{}]*\}{2,3}/y;

/** Where one of `stops` comes next, outside quotes and brackets. The end when it does not. */
function find(css: string, from: number, stops: string): number {
  let depth = 0;
  for (let i = from; i < css.length; i += 1) {
    const char = css[i];
    if (char === '\\') i += 1;
    else if (char === '"' || char === "'") {
      for (i += 1; i < css.length && css[i] !== char; i += 1) if (css[i] === '\\') i += 1;
    } else if (depth === 0 && stops.includes(char)) return i;
    else if (char === '(' || char === '[') depth += 1;
    else if (char === ')' || char === ']') depth = Math.max(0, depth - 1);
  }
  return css.length;
}

/** The end of a rule that opened just before `from`. Rules inside it, and variables, open and close more. */
function findClose(css: string, from: number): number {
  let at = find(css, from, '{}');
  for (let open = 0; at < css.length; at = find(css, at + 1, '{}')) {
    if (css[at] === '{') open += 1;
    else if (open === 0) return at;
    else open -= 1;
  }
  return css.length;
}

function scopeSelectors(list: string, scope: string): string {
  const out: string[] = [];
  for (let at = 0; at < list.length;) {
    const end = find(list, at, ',');
    // The block stands in for the page: `body` is the block itself.
    const inner = list.slice(at, end).trim().replace(/^((html|body|:root)(?![\w-])[^\s>+~]*\s*>?\s*)+/i, '');
    out.push(`${scope} ${inner}`.trim());
    at = end + 1;
  }
  return out.join(',');
}

function scopeRules(css: string, scope: string, depth = 0): string {
  if (depth > MAX_DEPTH) return '';
  let out = '';
  for (let at = 0; at < css.length;) {
    if (/\s/.test(css[at])) { at += 1; continue; }
    VARIABLE.lastIndex = at;
    const variable = VARIABLE.exec(css)?.[0];
    if (variable) { out += variable; at += variable.length; continue; }

    const start = find(css, at, '{;}');
    // Without a body it is an import, which could restyle the whole email, or a mistake.
    if (css[start] !== '{') { at = start + 1; continue; }
    const end = findClose(css, start + 1);
    const head = css.slice(at, start).trim();
    const body = css.slice(start + 1, end);
    if (GROUPS.test(head)) out += `${head}{${scopeRules(body, scope, depth + 1)}}`;
    else out += `${head.startsWith('@') ? head : scopeSelectors(head, scope)}{${body}}`;
    at = end + 1;
  }
  return out;
}

/** `scope` is a selector, such as ".block". */
export function scopeCss(css: string, scope: string): string {
  const plain = css.replace(/\/\*[\s\S]*?(\*\/|$)|<!--|-->/g, ' ');
  // Nothing in the styles may close their tag.
  return scopeRules(plain, scope).replace(/<(?=[/!a-z])/gi, '\\3c ');
}
