import type { ImportColumn, ImportColumnRole } from '@/types/newsletter';

export const COLUMN_ROLES: { value: ImportColumnRole; label: string }[] = [
  { value: 'email', label: 'Email' },
  { value: 'first_name', label: 'First name' },
  { value: 'last_name', label: 'Last name' },
  { value: 'tags', label: 'Tags' },
  { value: 'custom_field', label: 'Custom field' },
  { value: 'skip', label: "Don't import" },
];

function guessRole(header: string): ImportColumnRole {
  const name = header.trim().toLowerCase();
  if (name.includes('email')) return 'email';
  if (name.includes('first')) return 'first_name';
  if (name.includes('last')) return 'last_name';
  if (name === 'tag' || name === 'tags') return 'tags';
  return 'skip';
}

/** A first guess at what each column of the file holds. */
export const guessColumns = (headers: string[]): ImportColumn[] => headers.map((header) => ({ header, role: guessRole(header), field_name: null }));
