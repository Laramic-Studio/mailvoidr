import { FOCUS } from '@/components/avara/styles';
import { cn } from '@/lib/utils';
import type { SupportImage } from '@/types/support';

/** Screenshots on a message. Each opens full size in a new tab. */
export function MessageImages({ images }: { images: SupportImage[] }) {
  if (images.length === 0) return null;

  return (
    <ul className="flex flex-wrap gap-2">
      {images.map((image) => (
        <li key={image.id}>
          <a href={image.url} target="_blank" rel="noreferrer" aria-label={`Open ${image.name}`} className={cn('block overflow-hidden rounded-2xl ring-1 ring-border', FOCUS)}>
            <img src={image.url} alt={image.name} loading="lazy" className="h-28 w-40 object-cover object-top" />
          </a>
        </li>
      ))}
    </ul>
  );
}
