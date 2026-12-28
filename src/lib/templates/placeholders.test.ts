import { describe, expect, it } from 'vitest';
import { cleanTemplateVariables } from './editor';
import { fillPlaceholders, tidyPlaceholders, withUsedVariables } from './placeholders';

describe('tidyPlaceholders', () => {
  it.each([
    ['{{ name }}', '{{name}}'],
    ['{{first name}}', '{{first_name}}'],
    ['{{&nbsp;name&nbsp;}}', '{{name}}'],
    ['<b>Hi {{na</b>me}}', '<b>Hi {{name}}</b>'],
    ['{{first_name | my friend}}', '{{first_name|my friend}}'],
    ['{{{ rows }}}', '{{{rows}}}'],
    ['{{unsubscribe_url}}', '{{unsubscribe_url}}'],
    ['a { b } {{}} {{?}}', 'a { b } {{}} {{?}}'],
  ])('%s', (typed, tidy) => expect(tidyPlaceholders(typed)).toBe(tidy));
});

it('lists what the email uses once, and leaves out what the newsletter fills', () => {
  const listed = [{ key: 'name', default: 'there' }];
  expect(withUsedVariables(listed, 'Hi {{name}} {{total}} {{ total }} {{unsubscribe_url}}')).toEqual([...listed, { key: 'total' }]);
  expect(withUsedVariables([], '{{{rows}}}')).toEqual([{ key: 'rows' }]);
  expect(withUsedVariables(listed, 'Hi {{name}}')).toBe(listed);
});

it('fills example values the way the server does', () => {
  expect(fillPlaceholders('{{name}} {{x|you}} {{y}}', { name: 'Tom & Jo', y: '' })).toBe('Tom & Jo you {{y}}');
  expect(fillPlaceholders('{{name}}', { name: '<b>' }, { html: true })).toBe('&lt;b&gt;');
  expect(fillPlaceholders('{{{name}}} {{{x|you}}} {{{name}}', { name: '<b>' }, { html: true })).toBe('<b> you {&lt;b&gt;');
});

it('saves variable names that can be filled, each once', () => {
  expect(cleanTemplateVariables([{ key: ' {{First name}} ' }, { key: 'First_name' }, { key: '' }]).map((item) => item.key)).toEqual(['First_name']);
});
