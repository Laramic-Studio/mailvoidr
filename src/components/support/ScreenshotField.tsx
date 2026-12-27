import { useEffect, useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { FOCUS } from '@/components/avara/styles';
import type { Screenshots } from '@/hooks/useScreenshots';
import { MAX_SCREENSHOTS, SCREENSHOT_TYPES } from '@/lib/screenshots';
import { cn } from '@/lib/utils';

function Preview({ image, onRemove }: { image: File; onRemove: () => void }) {
  const [url, setUrl] = useState<string>();

  useEffect(() => {
    const next = URL.createObjectURL(image);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [image]);

  return (
    <li className="relative">
      <img src={url} alt={image.name} className="h-20 w-28 rounded-2xl object-cover object-top ring-1 ring-border" />
      <button
        type="button"
        aria-label={`Remove ${image.name}`}
        onClick={onRemove}
        className={cn('absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full bg-foreground text-background', FOCUS)}
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </li>
  );
}

/** Pick or paste screenshots to send with a message. */
export function ScreenshotField({ screenshots }: { screenshots: Screenshots }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { images, add, remove } = screenshots;

  return (
    <div>
      {images.length > 0 && (
        <ul className="mb-3 flex flex-wrap gap-3">
          {images.map((image, index) => (
            <Preview key={`${image.name}-${image.lastModified}-${index}`} image={image} onRemove={() => remove(image)} />
          ))}
        </ul>
      )}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <PillButton icon={ImagePlus} disabled={images.length >= MAX_SCREENSHOTS} onClick={() => inputRef.current?.click()} data-testid="ticket-add-screenshot">
          Add screenshot
        </PillButton>
        <span className="text-[12.5px] text-muted-foreground">Or paste one. Up to {MAX_SCREENSHOTS}, 5 MB each.</span>
      </div>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={SCREENSHOT_TYPES.join(',')}
        aria-label="Screenshots"
        className="hidden"
        onChange={(event) => {
          add(Array.from(event.target.files ?? []));
          event.target.value = '';
        }}
      />
    </div>
  );
}
