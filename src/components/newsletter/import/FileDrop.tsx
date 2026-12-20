import { useState, type DragEvent } from 'react';
import { Loader2, Upload } from 'lucide-react';
import { WELL, WELL_HOVER } from '@/components/avara/styles';
import { cn } from '@/lib/utils';

/** A file to drop or choose. */
export function FileDrop({ busy, disabled, hint, onFile }: { busy: boolean; disabled: boolean; hint: string; onFile: (file: File) => void }) {
  const [over, setOver] = useState(false);
  const off = busy || disabled;
  const Icon = busy ? Loader2 : Upload;

  const drop = (event: DragEvent) => {
    event.preventDefault();
    setOver(false);
    const file = event.dataTransfer.files[0];
    if (file && !off) onFile(file);
  };

  return (
    <label
      onDragOver={(event) => { event.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={drop}
      className={cn(
        'flex min-h-44 flex-col items-center justify-center rounded-[1.25rem] px-4 py-8 text-center text-[13.5px] ring-1 ring-inset ring-foreground/10 transition-shadow focus-within:ring-2 focus-within:ring-ring',
        WELL,
        off ? 'cursor-not-allowed opacity-60' : ['cursor-pointer', WELL_HOVER],
        over && !off && 'ring-2 ring-primary',
      )}
    >
      <Icon aria-hidden className={cn('mb-3 h-5 w-5 text-muted-foreground', busy && 'animate-spin')} />
      <span className="font-medium">{busy ? 'Reading the file…' : 'Drop your file here, or choose one'}</span>
      <span className="mt-1 text-[12.5px] text-muted-foreground">{hint}</span>
      <input
        type="file"
        accept=".csv,text/csv"
        className="sr-only"
        disabled={off}
        data-testid="import-file"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) onFile(file);
        }}
      />
    </label>
  );
}
