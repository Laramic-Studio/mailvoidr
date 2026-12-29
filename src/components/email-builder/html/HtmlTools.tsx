import { useRef } from 'react';
import { ImageUp, Loader2, TriangleAlert } from 'lucide-react';
import { IMAGE_TYPES, useImageUpload } from '@/hooks/email-builder/useImageUpload';
import { htmlProblems } from '@/lib/email-builder/html';
import type { TemplateVariable } from '@/types';
import { ToolButton } from '../ToolButton';
import { VariableMenu } from '../VariableMenu';

interface HtmlToolsProps {
  code: string;
  variables: TemplateVariable[];
  onInsert: (text: string) => void;
}

/** Above the code: things to insert, and what an inbox would not like. */
export function HtmlTools({ code, variables, onInsert }: HtmlToolsProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const { upload, uploading } = useImageUpload((url) => onInsert(`<img src="${url}" alt="" width="100%" style="display:block; border:0;">`));
  const problems = htmlProblems(code);

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-1 border-b border-border/60 px-3 py-2">
      <VariableMenu variables={variables} onInsert={onInsert} />
      <ToolButton icon={uploading ? Loader2 : ImageUp} label="Insert a picture" disabled={uploading} onClick={() => fileRef.current?.click()} />
      <input
        ref={fileRef}
        type="file"
        accept={IMAGE_TYPES.join()}
        aria-label="Picture file"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) upload(file);
        }}
      />
      {problems.length > 0 && (
        <p role="status" className="ml-auto flex min-w-0 items-center gap-2 pl-3 text-[12.5px] text-amber-700 dark:text-amber-400">
          <TriangleAlert className="h-3.5 w-3.5 shrink-0" />
          <span>{problems.join(' ')}</span>
        </p>
      )}
    </div>
  );
}
