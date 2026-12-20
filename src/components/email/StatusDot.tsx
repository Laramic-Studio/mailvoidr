import { cn } from '@/lib/utils';

const COLOR = { pass: 'bg-primary', warn: 'bg-amber-500', fail: 'bg-rose-500' };
const WORD = { pass: 'Good', warn: 'Warning', fail: 'Problem' };

/** A coloured dot for one check, lined up with the first line of text beside it. */
export function StatusDot({ status }: { status: keyof typeof COLOR }) {
  return <span role="img" aria-label={WORD[status]} className={cn('mt-[7px] h-1.5 w-1.5 shrink-0 self-start rounded-full', COLOR[status])} />;
}
