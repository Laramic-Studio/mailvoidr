import type { TemplateVariable } from '@/types';
import { createBlock as make } from './blocks';
import { emptyDocument } from './parse';
import type { Block, EmailDocument } from './types';

/** A whole email to begin from. */
export interface Starter {
  id: string;
  name: string;
  /** Variables the starter uses, so they can be added to the template. */
  variables: TemplateVariable[];
  create: () => EmailDocument;
}

const starter = (id: string, name: string, variables: TemplateVariable[], blocks: () => Block[]): Starter => ({
  id,
  name,
  variables,
  create: () => ({ ...emptyDocument(), blocks: blocks() }),
});

const NAME: TemplateVariable = { key: 'name', label: 'Recipient name', default: 'there' };
const signOff = (text: string) => [make('divider', { space: 16 }), make('text', { html: `<p>${text}</p>`, size: 13 })];

export const STARTERS: Starter[] = [
  starter('welcome', 'Welcome', [NAME], () => [
    make('heading', { text: 'Welcome, {{name}}', size: 32 }),
    make('text', { html: '<p>Your account is ready. Here is the best place to start.</p>' }),
    make('button', { label: 'Set up your account', space: 14 }),
    make('columns', {
      space: 14,
      columns: [
        [make('heading', { text: 'Learn', size: 18, space: 4 }), make('text', { html: '<p>A short guide to the basics.</p>', size: 15, space: 4 })],
        [make('heading', { text: 'Ask', size: 18, space: 4 }), make('text', { html: '<p>Reply to this email and we will help.</p>', size: 15, space: 4 })],
      ],
    }),
    ...signOff('You got this email because you signed up.'),
  ]),
  starter('code', 'Sign-in code', [NAME, { key: 'code', label: 'Sign-in code', default: '482913' }], () => [
    make('heading', { text: 'Your sign-in code', align: 'center' }),
    make('text', { html: '<p>Hi {{name}}, enter this code to sign in.</p>', align: 'center' }),
    make('code', { space: 16 }),
    make('text', { html: "<p>If you didn't ask for it, you can ignore this email.</p>", align: 'center', size: 14 }),
  ]),
  starter('receipt', 'Receipt', [NAME, { key: 'order_number', label: 'Order number', default: '1042' }, { key: 'total', label: 'Total', default: '$48.00' }], () => [
    make('heading', { text: 'Thanks for your order' }),
    make('text', { html: '<p>Hi {{name}}, here is your receipt for order <strong>#{{order_number}}</strong>.</p>' }),
    make('rows', { items: [{ label: 'Linen notebook', value: '$30.00' }, { label: 'Delivery', value: '$18.00' }, { label: 'Total', value: '{{total}}' }] }),
    make('button', { label: 'View your order', space: 16 }),
    ...signOff('Questions? Just reply to this email.'),
  ]),
  starter('news', 'Announcement', [], () => [
    make('columns', {
      layout: '100', background: 'strong', bleed: true, space: 48,
      columns: [[
        make('heading', { text: 'Something new is here', size: 36, align: 'center' }),
        make('text', { html: '<p>Say what changed and why it matters, in two sentences.</p>', align: 'center' }),
        make('button', { label: 'See what’s new', align: 'center', space: 14 }),
      ]],
    }),
    make('spacer', { height: 12 }),
    make('text', { html: '<p>Add the details here: who it is for, when it starts and what to do next.</p>' }),
    make('links', { space: 18 }),
  ]),
];
