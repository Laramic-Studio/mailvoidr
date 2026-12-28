import { useRef } from 'react';
import { Upload } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { TextField } from '@/components/avara/TextField';
import { IMAGE_TYPES, useImageUpload } from '@/hooks/email-builder/useImageUpload';

/** A picture to upload, or its address. */
export function ImageField({ label = 'Image', value, onChange }: { label?: string; value: string; onChange: (src: string) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const { upload, uploading } = useImageUpload(onChange);
  return (
    <div className="space-y-2">
      <TextField label={label} placeholder="https://" value={value} onChange={(src) => onChange(src.trim())} />
      <PillButton icon={Upload} busy={uploading} disabled={uploading} className="w-full" onClick={() => fileRef.current?.click()}>
        {value ? 'Upload another' : 'Upload'}
      </PillButton>
      <input
        ref={fileRef}
        type="file"
        accept={IMAGE_TYPES.join()}
        aria-label={`${label} file`}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) upload(file);
        }}
      />
    </div>
  );
}
