import { useRef } from 'react';
import { Upload } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import type { FormBuilderState } from '@/hooks/useFormBuilder';

/** A logo to upload. It saves straight away. */
export function LogoField({ url, note, builder, placement }: { url: string | null; note: string; builder: FormBuilderState; placement: 'confirmation_email' | 'confirmation_page' }) {
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <div>
      <p className="mb-1.5 text-[13px]">Logo (optional)</p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {url && <img src={url} alt="Current logo" className="h-10 max-w-32 object-contain" />}
        <PillButton icon={Upload} busy={builder.uploading} disabled={builder.uploading} onClick={() => fileRef.current?.click()}>{url ? 'Replace' : 'Upload'}</PillButton>
        <span className="text-[12.5px] text-muted-foreground">{note}</span>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg"
        aria-label="Logo"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) builder.setLogo(file, placement);
        }}
      />
    </div>
  );
}
