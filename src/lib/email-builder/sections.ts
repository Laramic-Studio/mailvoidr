import { createBlock as block } from './blocks';
import type { Block } from './types';

/** Several blocks that work together. They use the email's own colours. */
export interface ReadySection {
  id: string;
  name: string;
  create: () => Block[];
}

const small = (html: string) => block('text', { html: `<p>${html}</p>`, size: 15, space: 4 });
const title = (text: string) => block('heading', { text, size: 18, space: 4 });

export const SECTIONS: ReadySection[] = [
  {
    id: 'hero',
    name: 'Opening banner',
    create: () => [
      block('columns', {
        layout: '100', background: 'strong', bleed: true, space: 44,
        columns: [[
          block('heading', { text: 'Your headline here', size: 36, align: 'center' }),
          block('text', { html: '<p>One line that says why this matters.</p>', align: 'center' }),
          block('button', { label: 'Get started', align: 'center', space: 14 }),
        ]],
      }),
    ],
  },
  {
    id: 'image-text',
    name: 'Image and text',
    create: () => [
      block('columns', { space: 16, columns: [[block('image', { space: 4 })], [title('A short title'), small('Say what the picture shows and what to do next.'), block('button', { label: 'See more' })]] }),
    ],
  },
  {
    id: 'cards',
    name: 'Three cards',
    create: () => [
      block('columns', {
        layout: '33-33-33', background: 'soft', space: 14,
        columns: [[title('Plan'), small('What it helps with.')], [title('Build'), small('What it helps with.')], [title('Share'), small('What it helps with.')]],
      }),
    ],
  },
  {
    id: 'offer',
    name: 'Offer code',
    create: () => [
      block('columns', {
        layout: '100', background: 'soft', space: 14,
        columns: [[
          block('heading', { text: '20% off your next order', size: 24, align: 'center' }),
          block('code', { value: 'THANKS20' }),
          block('text', { html: '<p>Use it at checkout before Sunday.</p>', size: 14, align: 'center' }),
        ]],
      }),
    ],
  },
  {
    id: 'delivery',
    name: 'Order status',
    create: () => [title('Your order is on its way'), block('progress'), block('rows', { items: [{ label: 'Order', value: '#1042' }, { label: 'Arrives', value: 'Thursday' }], total: false })],
  },
  {
    id: 'testimonial',
    name: 'Customer quote',
    create: () => [block('quote', { text: 'It took us an afternoon to set up, and we have not looked back.', author: 'Name, company', space: 16 })],
  },
  {
    id: 'footer',
    name: 'Footer',
    create: () => [
      block('divider', { space: 16 }),
      block('links'),
      block('text', { html: '<p>Your company, your address</p>', size: 13, align: 'center', space: 6 }),
    ],
  },
];
