import { describe, expect, it } from 'vitest';
import { createBlock } from './blocks';
import { compileEmail } from './compile';
import { cleanOwnHtml, cleanSharedHtml } from './own-html';
import { emptyDocument } from './parse';

const compile = (...blocks: Parameters<typeof compileEmail>[0]['blocks']) => compileEmail({ ...emptyDocument(), blocks });

describe('cleanOwnHtml', () => {
  it('removes what can run and keeps the rest', () => {
    const html = cleanOwnHtml('<script>x</script><iframe src="//a"></iframe><p style="color:red" onclick="x()">Hi</p><a href=" java\nscript:x">a</a><a href="{{x}}javascript:x">b</a><a href="{{link}}">c</a>');
    expect(html).toBe('<p style="color:red">Hi</p><a>a</a><a>b</a><a href="{{link}}">c</a>');
  });

  it('takes the inside of a whole page, with its styles and Outlook comments', () => {
    expect(cleanOwnHtml('<!doctype html><html><head><style>p{margin:0}</style></head><body><!--[if mso]>x<![endif]--><p>Hi</p></body></html>')).toBe('<style>p{margin:0}</style><!--[if mso]>x<![endif]--><p>Hi</p>');
  });

  it('closes open tags and leaves rows from a variable in their table', () => {
    expect(cleanOwnHtml('</td></table><div><b>Hi')).toBe('<div><b>Hi</b></div>');
    expect(cleanOwnHtml('<table><tbody>{{{rows}}}</tbody></table>')).toBe('<table><tbody>{{{rows}}}</tbody></table>');
  });

  it('finds a script address in the fallback of a variable', () => {
    for (const href of ['{{x|javascript:a}}', '{{{x|javascript:a}}}', '{{x|java}}script:a', '{{x|java|script:a}}', '{{a|java}}{{b|zz}}script:a', '{{a|x}}'.repeat(7)]) {
      expect(cleanOwnHtml(`<a href="${href}">a</a>`)).toBe('<a>a</a>');
    }
    const fine = '<a href="{{x|https://a.com}}" title="JavaScript: the basics">a</a>';
    expect(cleanOwnHtml(fine)).toBe(fine);
  });

  it('does not bring back a script that waited as a variable', () => {
    for (const code of ['<!--own:{{{x|<img src=x onerror=a()>}}}-->', '<p>{{{x|<img src=x onerror=a()>}}}</p>', '<p>{{{x|--><img src=x onerror=a()>}}}</p>']) {
      expect(cleanOwnHtml(code).replace(/<!--[\s\S]*?-->/g, '')).not.toContain('onerror');
    }
  });

  it('is quick with input made to be slow', () => {
    const start = Date.now();
    for (const code of [`<a href="${'{'.repeat(2e5)}">a</a>`, '<!--'.repeat(5e4), '<html '.repeat(3e4), `<style>${'@media x{'.repeat(2e4)}</style>`]) cleanSharedHtml(code, 'a');
    expect(Date.now() - start).toBeLessThan(2000);
  });

  it('drops tags that can hide a script', () => {
    expect(cleanOwnHtml('<template><script>x()</script></template><noscript><p title="</noscript><img src=x onerror=a()>"></noscript>b')).not.toMatch(/script|onerror|template/);
    expect(cleanOwnHtml('<!--><img src=x onerror=a()>-->')).not.toContain('onerror');
  });

  it('leaves Outlook comments whole when a variable is inside', () => {
    const table = '<table><!--[if mso]>{{{rows}}}<![endif]--><tbody><tr><td>x</td></tr></tbody></table>';
    expect(cleanOwnHtml(table)).toBe(table);
    expect(cleanOwnHtml('<!--{{{off}}}--><p>a</p>')).toBe('<!--{{{off}}}--><p>a</p>');
  });

  it('keeps styles inside the block when the page is shared', () => {
    expect(cleanSharedHtml('<style>p{margin:0}</style><p>Hi</p>', 'a"1')).toBe('<div class="own-a1"><style>.own-a1 p{margin:0}</style><p>Hi</p></div>');
    expect(cleanSharedHtml('<p>Hi</p>', 'a')).toBe('<p>Hi</p>');
    expect(cleanSharedHtml('<!--[if mso]><style>td{a:b}</style><![endif]--><p>Hi</p>', 'a')).toBe('<div class="own-a"><!--[if mso]><style>.own-a td{a:b}</style><![endif]--><p>Hi</p></div>');
    expect(cleanSharedHtml('<!--[if !mso]><!--><style>td{a:b}</style><!--<![endif]-->', 'a')).toBe('<div class="own-a"><!--[if !mso]><!--><style>.own-a td{a:b}</style><!--<![endif]--></div>');
  });
});

describe('an HTML block in the email', () => {
  it('is sent as written, whatever is in it', async () => {
    const code = '<p title="</mj-text>$&amp;">{{ first name }} 100% é 😀</p>';
    const html = await compile(createBlock('html', { code }), createBlock('heading', { text: 'After' }));
    expect(html).toContain('{{first_name}} 100% é 😀</p>');
    expect(html).toContain('After');
    expect(html).not.toContain('<own-html');
  });

  it('is left out when empty', async () => {
    expect(await compile(createBlock('html', { code: '<script>x</script>' }), createBlock('spacer'))).not.toContain('own-html');
  });

  it('cannot be faked by typed text', async () => {
    const fake = '<own-html code="%3Cb%3Efake%3C%2Fb%3E"></own-html>';
    const html = await compile(createBlock('heading', { text: fake }), createBlock('text', { html: `<p>${fake.replace(/</g, '&lt;')}<a href='https://a.com/${fake}'>x</a></p>` }), createBlock('button', { label: fake, href: `https://a.com/${fake}` }));
    expect(html).not.toContain('<b>fake');
  });
});
