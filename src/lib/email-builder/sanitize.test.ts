import { describe, expect, it } from 'vitest';
import { completeLink, hrefAttribute, safeLink, sanitizeRichText } from './sanitize';

describe('sanitizeRichText', () => {
  it('drops scripts, handlers, styles and unsafe links but keeps the words', () => {
    const html = sanitizeRichText('<div onclick="x()">Hi <b style="color:red">you</b><script>bad()</script><img src=x onerror=bad()><a href="javascript:bad()">click</a></div>');
    expect(html).toBe('<p>Hi <strong>you</strong>click</p>');
  });

  it('gives the same result the second time', () => {
    const once = sanitizeRichText('<div>a &lt;b&gt;</div><svg><a href="x">y</a></svg><ul><li>1</li></ul>');
    expect(sanitizeRichText(once)).toBe(once);
  });
});

describe('links', () => {
  it('allows web, mail and phone addresses, and variables', () => {
    expect(safeLink('https://a.com')).toBe('https://a.com');
    expect(safeLink('{{reset_url}}')).toBe('{{reset_url}}');
    expect(safeLink(' JaVaScRiPt:alert(1)')).toBe('');
    expect(safeLink('data:text/html,x')).toBe('');
    expect(safeLink('{{x}}javascript:alert(1)')).toBe('');
    expect(safeLink('{{base_url}}/go?at=10:30')).toBe('{{base_url}}/go?at=10:30');
  });

  it('completes what people type', () => {
    expect(completeLink('example.com/a')).toBe('https://example.com/a');
    expect(completeLink('ada@example.com')).toBe('mailto:ada@example.com');
    expect(completeLink('javascript:alert(1).x')).toBe('');
  });

  it('cannot break out of the attribute', () => {
    expect(hrefAttribute('https://a.com/"onmouseover="x')).toBe(' href="https://a.com/&quot;onmouseover=&quot;x"');
  });
});
