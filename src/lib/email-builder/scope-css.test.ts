import { expect, it } from 'vitest';
import { scopeCss } from './scope-css';

it.each([
  ['p, td > a:not(.x, .y){color:red}', '.b p,.b td > a:not(.x, .y){color:red}'],
  ['body{margin:0} html > body p{a:b} .body{c:d}', '.b{margin:0}.b p{a:b}.b .body{c:d}'],
  ['@media (max-width:600px){p{a:b}td{c:d}}h1{e:f}', '@media (max-width:600px){.b p{a:b}.b td{c:d}}.b h1{e:f}'],
  ['@font-face{font-family:x}@keyframes k{from{a:b}to{c:d}}', '@font-face{font-family:x}@keyframes k{from{a:b}to{c:d}}'],
  ['@import url(x.css);p{a:b}', '.b p{a:b}'],
  ['/* a{ */p{color:{{c}}}', '.b p{color:{{c}}}'],
  ['{{{css}}}p{a:b}', '{{{css}}}.b p{a:b}'],
  ['p::after{content:"}{\\""}a{b:c}', '.b p::after{content:"}{\\""}.b a{b:c}'],
  ['p{a:b', '.b p{a:b}'],
  ['}} ; p', ''],
])('scopes %s', (css, scoped) => expect(scopeCss(css, '.b')).toBe(scoped));

it('cannot close its own tag', () => {
  expect(scopeCss('p{a:"<//**/style><img>"}<!-- <///**/style>', '.b')).not.toMatch(/<[/!a-z]/i);
});
