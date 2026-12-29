import {
  AlignLeft, ChartNoAxesColumnIncreasing, CodeXml, Columns2, Columns3, Columns4, Heading, Image, KeyRound, Link2, List, ListOrdered,
  Minus, MousePointerClick, MoveVertical, Play, Quote, ReceiptText, Signature, Square, type LucideIcon,
} from 'lucide-react';
import { createBlock } from './blocks';
import type { Block, ColumnLayout } from './types';

/** Something people can add. Several items can make the same type of block with a different start. */
export interface LibraryItem {
  id: string;
  label: string;
  /** Other words people may search for. */
  keywords: string;
  icon: LucideIcon;
  create: () => Block;
  /** Holds columns, which cannot go inside other columns. */
  topLevelOnly?: boolean;
}

const textColumns = (layout: ColumnLayout, count: number) => () =>
  createBlock('columns', { layout, columns: Array.from({ length: count }, () => [createBlock('text')]) });

export const LIBRARY: { group: string; items: LibraryItem[] }[] = [
  {
    group: 'Writing',
    items: [
      { id: 'text', label: 'Text', keywords: 'paragraph body copy', icon: AlignLeft, create: () => createBlock('text') },
      { id: 'heading', label: 'Heading', keywords: 'title headline', icon: Heading, create: () => createBlock('heading') },
      { id: 'list', label: 'List', keywords: 'bullet points', icon: List, create: () => createBlock('text', { html: '<ul><li>First</li><li>Second</li></ul>' }) },
      { id: 'steps', label: 'Steps', keywords: 'numbered list order', icon: ListOrdered, create: () => createBlock('text', { html: '<ol><li>First</li><li>Then</li></ol>' }) },
      { id: 'quote', label: 'Quote', keywords: 'testimonial review', icon: Quote, create: () => createBlock('quote') },
    ],
  },
  {
    group: 'Actions',
    items: [
      { id: 'button', label: 'Button', keywords: 'call to action cta', icon: MousePointerClick, create: () => createBlock('button') },
      { id: 'links', label: 'Links', keywords: 'social footer menu', icon: Link2, create: () => createBlock('links') },
      { id: 'code', label: 'Login or promo code', keywords: 'otp sign-in coupon promo discount', icon: KeyRound, create: () => createBlock('code') },
    ],
  },
  {
    group: 'Media',
    items: [
      { id: 'image', label: 'Image', keywords: 'photo picture', icon: Image, create: () => createBlock('image') },
      { id: 'logo', label: 'Logo', keywords: 'brand image', icon: Signature, create: () => createBlock('image', { width: 25, radius: 0, align: 'left', alt: 'Logo' }) },
      { id: 'video', label: 'Video', keywords: 'youtube play', icon: Play, create: () => createBlock('video') },
    ],
  },
  {
    group: 'Details',
    items: [
      { id: 'rows', label: 'Order lines', keywords: 'table invoice receipt price rows', icon: ReceiptText, create: () => createBlock('rows') },
      { id: 'progress', label: 'Progress', keywords: 'bar percent status', icon: ChartNoAxesColumnIncreasing, create: () => createBlock('progress') },
      { id: 'html', label: 'HTML', keywords: 'custom code own markup embed', icon: CodeXml, create: () => createBlock('html') },
    ],
  },
  {
    group: 'Layout',
    items: [
      { id: 'box', label: 'Box', keywords: 'container card background', icon: Square, create: () => createBlock('columns', { layout: '100', columns: [[createBlock('text')]], background: 'soft' }), topLevelOnly: true },
      { id: 'columns-2', label: '2 columns', keywords: 'side by side', icon: Columns2, create: textColumns('50-50', 2), topLevelOnly: true },
      { id: 'columns-3', label: '3 columns', keywords: 'side by side', icon: Columns3, create: textColumns('33-33-33', 3), topLevelOnly: true },
      { id: 'columns-4', label: '4 columns', keywords: 'side by side', icon: Columns4, create: textColumns('25-25-25-25', 4), topLevelOnly: true },
      { id: 'divider', label: 'Divider', keywords: 'line rule separator', icon: Minus, create: () => createBlock('divider') },
      { id: 'spacer', label: 'Space', keywords: 'gap empty', icon: MoveVertical, create: () => createBlock('spacer') },
    ],
  },
];

/** Groups with the items that match, leaving out empty groups. */
export function searchLibrary(query: string) {
  const words = query.trim().toLowerCase();
  if (!words) return LIBRARY;
  return LIBRARY.map(({ group, items }) => ({ group, items: items.filter((item) => `${item.label} ${item.keywords}`.toLowerCase().includes(words)) }))
    .filter(({ items }) => items.length > 0);
}
