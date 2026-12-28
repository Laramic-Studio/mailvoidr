import { useRef, type CSSProperties } from 'react';
import { ImagePlus, Loader2 } from 'lucide-react';
import { IMAGE_TYPES, useImageUpload } from '@/hooks/email-builder/useImageUpload';
import { muted, tint } from '@/lib/email-builder/theme';
import type { EmailTheme } from '@/lib/email-builder/types';

interface ImagePlaceholderProps {
  theme: EmailTheme;
  style: CSSProperties;
  /** Left out in thumbnails, where nothing can be uploaded. */
  onUploaded?: (src: string) => void;
}

const BOX = 'flex min-h-40 items-center justify-center gap-2 text-[13px]';

/** Where a picture will go. Click it, or drop a file on it. */
export function ImagePlaceholder({ theme, style, onUploaded }: ImagePlaceholderProps) {
  const look = { ...style, background: tint(theme), color: muted(theme) };
  if (!onUploaded) return <div className={BOX} style={look}><ImagePlus className="h-5 w-5" /></div>;
  return <UploadBox style={look} onUploaded={onUploaded} />;
}

function UploadBox({ style, onUploaded }: { style: CSSProperties; onUploaded: (src: string) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const { upload, uploading } = useImageUpload(onUploaded);
  const Icon = uploading ? Loader2 : ImagePlus;
  return (
    <>
      <button
        type="button"
        disabled={uploading}
        className={`${BOX} max-w-full px-3 outline-none focus-visible:underline`}
        style={{ ...style, display: 'flex' }}
        onClick={() => fileRef.current?.click()}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          const file = event.dataTransfer.files[0];
          if (file) upload(file);
        }}
      >
        <Icon className={uploading ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />
        {uploading ? 'Uploading' : 'Add an image'}
      </button>
      <input
        ref={fileRef}
        type="file"
        accept={IMAGE_TYPES.join()}
        aria-label="Image file"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) upload(file);
        }}
      />
    </>
  );
}
